import { NextResponse } from "next/server";

// Returns receiving-account details for one payment method, but only after
// a successful Cloudflare Turnstile check. Details come from environment
// variables (set in Vercel), never from the code or the page HTML.
//
// Env vars (each a JSON array of { "label": string, "value": string }):
//   PAYMENT_DETAILS_USD_LOCAL
//   PAYMENT_DETAILS_USD_SWIFT
//   PAYMENT_DETAILS_EUR_SEPA
//   TURNSTILE_SECRET_KEY

export const dynamic = "force-dynamic";

type Field = { label: string; value: string };

const ENV_KEYS = {
  "usd-local": "PAYMENT_DETAILS_USD_LOCAL",
  "usd-swift": "PAYMENT_DETAILS_USD_SWIFT",
  "eur-sepa": "PAYMENT_DETAILS_EUR_SEPA",
} as const;

type MethodId = keyof typeof ENV_KEYS;

const isDev = process.env.NODE_ENV !== "production";

// Cloudflare's official "always passes" test secret, used only in local dev
// when no real secret is configured.
const DEV_TEST_SECRET = "1x0000000000000000000000000000000AA";

const DEV_SAMPLE: Record<MethodId, Field[]> = {
  "usd-local": [
    { label: "Beneficiary name", value: "SAMPLE NAME" },
    { label: "Routing number", value: "000000000" },
    { label: "Account number", value: "0000000000" },
  ],
  "usd-swift": [
    { label: "Beneficiary name", value: "SAMPLE NAME" },
    { label: "SWIFT / BIC", value: "SAMPLEXXX" },
    { label: "Account number", value: "0000000000" },
  ],
  "eur-sepa": [
    { label: "Beneficiary name", value: "SAMPLE NAME" },
    { label: "IBAN", value: "XX00 0000 0000 0000 0000 00" },
    { label: "BIC", value: "SAMPLEXXX" },
  ],
};

const headers = {
  "Cache-Control": "no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers });
}

function loadDetails(method: MethodId): Field[] | null {
  const raw = process.env[ENV_KEYS[method]];
  if (!raw) return isDev ? DEV_SAMPLE[method] : null;
  try {
    const parsed = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (f) => f && typeof f.label === "string" && typeof f.value === "string"
      )
    ) {
      return parsed as Field[];
    }
  } catch {}
  console.error(`[payment-details] ${ENV_KEYS[method]} is not valid JSON`);
  return null;
}

async function verifyTurnstile(token: string, ip: string | null) {
  const secret =
    process.env.TURNSTILE_SECRET_KEY || (isDev ? DEV_TEST_SECRET : "");
  if (!secret) {
    console.error("[payment-details] TURNSTILE_SECRET_KEY is not set");
    return false;
  }
  const form = new URLSearchParams({ secret, response: token });
  if (ip) form.set("remoteip", ip);
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body: form, cache: "no-store" }
    );
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  let body: { method?: string; token?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  const method = body.method as MethodId;
  if (!method || !(method in ENV_KEYS)) {
    return json({ error: "Unknown payment method." }, 400);
  }
  if (!body.token || typeof body.token !== "string") {
    return json({ error: "Verification is missing. Please try again." }, 400);
  }

  const ip =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    null;

  if (!(await verifyTurnstile(body.token, ip))) {
    return json(
      { error: "We couldn't verify your browser. Please try again." },
      403
    );
  }

  const fields = loadDetails(method);
  if (!fields) {
    return json(
      {
        error:
          "These payment details are temporarily unavailable. Please contact us and we'll send them directly.",
      },
      503
    );
  }

  return json({ fields });
}
