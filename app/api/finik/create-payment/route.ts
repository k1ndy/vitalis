import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";
import {
  createFinikPayment,
  hasFinik,
  PREMIUM_CURRENCY,
  PREMIUM_PERIOD_DAYS,
  PREMIUM_PRICE,
} from "@/lib/finik";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const supabase = createClient();
  // В демо-режиме (нет Supabase) или без ключей Finik — фронт активирует Premium локально.
  if (!supabase || !hasFinik()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const origin = new URL(req.url).origin;
  const paymentId = crypto.randomUUID();

  // фиксируем «pending» платёж (RLS: user_id = auth.uid())
  const { error: insErr } = await supabase.from("payments").insert({
    user_id: user.id,
    payment_id: paymentId,
    amount: PREMIUM_PRICE,
    currency: PREMIUM_CURRENCY,
    status: "pending",
    plan: "premium",
    period_days: PREMIUM_PERIOD_DAYS,
  });
  if (insErr) {
    console.error("finik create-payment insert:", insErr);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }

  try {
    const paymentUrl = await createFinikPayment({
      amount: PREMIUM_PRICE,
      paymentId,
      redirectUrl: `${origin}/premium?status=success`,
      webhookUrl: `${origin}/api/finik/webhook`,
      description: "Vitalis Premium · 30 дней",
    });
    return NextResponse.json({ paymentUrl });
  } catch (err) {
    console.error("finik create-payment:", err);
    await supabase.from("payments").update({ status: "failed" }).eq("payment_id", paymentId);
    return NextResponse.json({ error: "finik_error" }, { status: 502 });
  }
}
