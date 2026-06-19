import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/supabase/admin";
import { verifyFinikSignature } from "@/lib/finik";

export const runtime = "nodejs";
export const maxDuration = 30;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Собирает строки из webhook, по которым можно найти наш платёж. */
function candidates(body: Record<string, unknown>): string[] {
  const out = new Set<string>();
  const fields = body.fields as Record<string, unknown> | undefined;
  if (fields) for (const v of Object.values(fields)) if (typeof v === "string") out.add(v);
  for (const key of ["id", "transactionId", "paymentId", "orderId"]) {
    const v = body[key];
    if (typeof v === "string") out.add(v);
  }
  return [...out].filter((s) => UUID_RE.test(s));
}

export async function POST(req: Request) {
  const signature = req.headers.get("signature");
  const ts = req.headers.get("x-api-timestamp");
  if (!signature) return NextResponse.json({ error: "no_signature" }, { status: 401 });

  // защита от replay: timestamp в пределах ±5 минут
  if (ts && Math.abs(Date.now() - Number(ts)) > 5 * 60 * 1000) {
    return NextResponse.json({ error: "stale_timestamp" }, { status: 401 });
  }

  const raw = await req.text();
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }

  // канонический стринг строим из тех же данных, что подписывал Finik
  const headers: Record<string, string> = { Host: req.headers.get("host") || "" };
  req.headers.forEach((v, k) => {
    if (k.toLowerCase().startsWith("x-api-")) headers[k] = v;
  });
  const path = new URL(req.url).pathname;

  const ok = verifyFinikSignature("POST", path, headers, undefined, body, signature);
  if (!ok) return NextResponse.json({ error: "invalid_signature" }, { status: 401 });

  const admin = getAdmin();
  if (!admin) {
    // Без service-role ключа финализировать нельзя. Отвечаем 200, чтобы Finik
    // не повторял бесконечно; платёж нужно будет сверить вручную.
    console.warn("finik webhook: SUPABASE_SERVICE_ROLE_KEY не задан — Premium не активирован");
    return NextResponse.json({ ok: true });
  }

  const ids = candidates(body);
  if (!ids.length) {
    console.warn("finik webhook: не нашёл идентификатор платежа в теле", body);
    return NextResponse.json({ ok: true });
  }

  const { data: pay } = await admin.from("payments").select("*").in("payment_id", ids).maybeSingle();
  if (!pay) {
    console.warn("finik webhook: платёж не найден для", ids);
    return NextResponse.json({ ok: true });
  }

  const status = String(body.status || "").toUpperCase();

  if (status === "SUCCEEDED") {
    if (pay.status === "succeeded") return NextResponse.json({ ok: true }); // идемпотентность
    const expires = new Date(Date.now() + (pay.period_days ?? 30) * 86400000).toISOString();

    await admin
      .from("payments")
      .update({
        status: "succeeded",
        finik_transaction_id: String(body.transactionId ?? body.id ?? ""),
      })
      .eq("id", pay.id);

    await admin.from("subscriptions").insert({
      user_id: pay.user_id,
      plan: pay.plan,
      status: "active",
      expires_at: expires,
    });

    await admin
      .from("profiles")
      .update({ plan: pay.plan, updated_at: new Date().toISOString() })
      .eq("id", pay.user_id);
  } else if (status === "FAILED") {
    await admin.from("payments").update({ status: "failed" }).eq("id", pay.id);
  }

  return NextResponse.json({ ok: true });
}
