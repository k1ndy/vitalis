import crypto from "crypto";

/**
 *  Интеграция с Finik Acquiring API (Кыргызстан, оплата по QR).
 *  Подпись запросов и проверка webhook реализованы по официальному
 *  алгоритму из Finik Web SDK (RSA-SHA256, Base64) на встроенном crypto —
 *  без внешних зависимостей. Тот же канонический стринг используется и для
 *  исходящей подписи, и для верификации входящего webhook.
 */

// ----- Конфиг / тариф -----
export const PREMIUM_PRICE = 299; // сом (KGS)
export const PREMIUM_PERIOD_DAYS = 30;
export const PREMIUM_CURRENCY = "KGS";

const ENV = (process.env.FINIK_ENV || "beta").toLowerCase();
const BASE_URL =
  ENV === "prod"
    ? "https://api.acquiring.averspay.kg"
    : "https://beta.api.acquiring.averspay.kg";

export const hasFinik = () =>
  !!process.env.FINIK_API_KEY &&
  !!process.env.FINIK_PRIVATE_PEM &&
  !!process.env.FINIK_ACCOUNT_ID;

function privateKeyPem() {
  return (process.env.FINIK_PRIVATE_PEM || "").replace(/\\n/g, "\n");
}

// Публичные ключи Finik (из официальной документации) для проверки webhook.
const FINIK_PUBLIC_KEY_PROD = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuF/PUmhMPPidcMxhZBPb
BSGJoSphmCI+h6ru8fG8guAlcPMVlhs+ThTjw2LHABvciwtpj51ebJ4EqhlySPyT
hqSfXI6Jp5dPGJNDguxfocohaz98wvT+WAF86DEglZ8dEsfoumojFUy5sTOBdHEu
g94B4BbrJvjmBa1YIx9Azse4HFlWhzZoYPgyQpArhokeHOHIN2QFzJqeriANO+wV
aUMta2AhRVZHbfyJ36XPhGO6A5FYQWgjzkI65cxZs5LaNFmRx6pjnhjIeVKKgF99
4OoYCzhuR9QmWkPl7tL4Kd68qa/xHLz0Psnuhm0CStWOYUu3J7ZpzRK8GoEXRcr8
tQIDAQAB
-----END PUBLIC KEY-----`;

const FINIK_PUBLIC_KEY_BETA = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAwlrlKz/8gLWd1ARWGA/8
o3a3Qy8G+hPifyqiPosiTY6nCHovANMIJXk6DH4qAqqZeLu8pLGxudkPbv8dSyG7
F9PZEAryMPzjoB/9P/F6g0W46K/FHDtwTM3YIVvstbEbL19m8yddv/xCT9JPPJTb
LsSTVZq5zCqvKzpupwlGS3Q3oPyLAYe+ZUn4Bx2J1WQrBu3b08fNaR3E8pAkCK27
JqFnP0eFfa817VCtyVKcFHb5ij/D0eUP519Qr/pgn+gsoG63W4pPHN/pKwQUUiAy
uLSHqL5S2yu1dffyMcMVi9E/Q2HCTcez5OvOllgOtkNYHSv9pnrMRuws3u87+hNT
ZwIDAQAB
-----END PUBLIC KEY-----`;

export const finikPublicKey = () =>
  ENV === "prod" ? FINIK_PUBLIC_KEY_PROD : FINIK_PUBLIC_KEY_BETA;

// ----- Канонический стринг (точно по спецификации Finik) -----
function stableStringify(v: unknown): string {
  if (v === null || v === undefined) return "null";
  if (Array.isArray(v)) return "[" + v.map(stableStringify).join(",") + "]";
  if (typeof v === "object") {
    const obj = v as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    return "{" + keys.map((k) => JSON.stringify(k) + ":" + stableStringify(obj[k])).join(",") + "}";
  }
  return JSON.stringify(v);
}

export function buildCanonical(
  method: string,
  path: string,
  headers: Record<string, string>,
  query: Record<string, string> | undefined,
  body: unknown
): string {
  let data = method.toLowerCase() + "\n";
  data += path + "\n";

  const hs: [string, string][] = [];
  for (const [k, v] of Object.entries(headers)) {
    const lk = k.toLowerCase();
    if (lk === "host" || lk.startsWith("x-api-")) hs.push([lk, String(v)]);
  }
  hs.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  data += hs.map(([k, v]) => `${k}:${v}`).join("&") + "\n";

  if (query && Object.keys(query).length) {
    const qk = Object.keys(query).sort();
    data += qk.map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(String(query[k]))}`).join("&") + "\n";
  }

  data += stableStringify(body);
  return data;
}

function signRSA(data: string): string {
  return crypto.createSign("RSA-SHA256").update(data, "utf8").sign(privateKeyPem(), "base64");
}

/** Проверка подписи входящего webhook публичным ключом Finik. */
export function verifyFinikSignature(
  method: string,
  path: string,
  headers: Record<string, string>,
  query: Record<string, string> | undefined,
  body: unknown,
  signatureBase64: string
): boolean {
  try {
    const data = buildCanonical(method, path, headers, query, body);
    return crypto
      .createVerify("RSA-SHA256")
      .update(data, "utf8")
      .verify(finikPublicKey(), signatureBase64, "base64");
  } catch {
    return false;
  }
}

export interface CreatePaymentInput {
  amount: number;
  paymentId: string; // наш UUID
  redirectUrl: string;
  webhookUrl: string;
  description?: string;
}

/** Создаёт платёж в Finik и возвращает URL страницы оплаты (из заголовка Location). */
export async function createFinikPayment(input: CreatePaymentInput): Promise<string> {
  const host = new URL(BASE_URL).host;
  const path = "/v1/payment";
  const timestamp = Date.now().toString();
  const apiKey = process.env.FINIK_API_KEY!;

  const body = {
    Amount: input.amount,
    CardType: "FINIK_QR",
    PaymentId: input.paymentId,
    RedirectUrl: input.redirectUrl,
    Data: {
      accountId: process.env.FINIK_ACCOUNT_ID!,
      name_en: process.env.FINIK_QR_NAME || "Vitalis Premium",
      webhookUrl: input.webhookUrl,
      description: input.description || "Vitalis Premium",
      // Наш идентификатор для сопоставления webhook -> платёж.
      // ПРИМЕЧАНИЕ: точное имя поля, которое Finik возвращает в webhook.fields,
      // нужно подтвердить (таблица "Fields within additionalData" в доке).
      additionalData: [{ fieldId: "orderId", value: input.paymentId }],
    },
  };

  const headers = { Host: host, "x-api-key": apiKey, "x-api-timestamp": timestamp };
  const signature = signRSA(buildCanonical("POST", path, headers, undefined, body));

  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "x-api-timestamp": timestamp,
      signature,
    },
    body: JSON.stringify(body),
    redirect: "manual", // не следовать за 302 — нам нужен Location
  });

  if (res.status === 302) {
    const location = res.headers.get("location");
    if (!location) throw new Error("Finik: пустой Location в 302");
    return location;
  }
  if (res.status === 201) {
    const json = (await res.json()) as { paymentUrl?: string };
    if (json.paymentUrl) return json.paymentUrl;
  }
  const text = await res.text().catch(() => "");
  throw new Error(`Finik ${res.status}: ${text}`);
}
