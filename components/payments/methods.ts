// Public, non-sensitive info about each payment route.
// Account numbers are NOT stored here: they live in Vercel environment
// variables and are only returned by /api/payment-details after a bot check.

export type RegionId = "us" | "uk" | "eu" | "other";
export type MethodId = "usd-local" | "usd-swift" | "eur-sepa";

export const REGIONS: {
  id: RegionId;
  title: string;
  hint: string;
  badge: string;
  methods: MethodId[]; // first one is the default / recommended
}[] = [
  {
    id: "us",
    title: "United States",
    hint: "Pay in USD from your US bank",
    badge: "US",
    methods: ["usd-local"],
  },
  {
    id: "uk",
    title: "United Kingdom",
    hint: "Pay from your UK bank in EUR or USD",
    badge: "UK",
    methods: ["eur-sepa", "usd-swift"],
  },
  {
    id: "eu",
    title: "Europe",
    hint: "Pay in EUR by SEPA bank transfer",
    badge: "EU",
    methods: ["eur-sepa", "usd-swift"],
  },
  {
    id: "other",
    title: "Anywhere else",
    hint: "Pay in USD by international wire",
    badge: "INTL",
    methods: ["usd-swift", "eur-sepa"],
  },
];

export const METHODS: Record<
  MethodId,
  {
    title: string;
    currency: "USD" | "EUR";
    rail: string;
    speed: string;
    summary: string;
  }
> = {
  "usd-local": {
    title: "USD bank transfer (US)",
    currency: "USD",
    rail: "ACH or domestic wire",
    speed: "ACH: 1–3 business days · Wire: same business day",
    summary: "A standard transfer from any US bank account.",
  },
  "usd-swift": {
    title: "USD international wire",
    currency: "USD",
    rail: "SWIFT",
    speed: "Usually 1–5 business days · Minimum $30",
    summary: "An international transfer sent in US dollars.",
  },
  "eur-sepa": {
    title: "EUR bank transfer",
    currency: "EUR",
    rail: "SEPA",
    speed: "Often instant, otherwise next business day",
    summary: "A low-cost euro transfer available from UK and European banks.",
  },
};

// Short "why pick this" lines on the method screen, per region
export function getMethodNote(
  region: RegionId,
  method: MethodId
): { badge?: string; note: string } {
  if (method === "usd-local")
    return { badge: "Recommended", note: "Pay by ACH or wire from any US bank account. ACH is usually free for you." };
  if (method === "eur-sepa") {
    if (region === "uk")
      return { badge: "Recommended", note: "Usually the cheapest and fastest option from a UK bank. Your bank converts GBP to EUR for you." };
    if (region === "eu")
      return { badge: "Recommended", note: "A standard euro bank transfer. Usually free or very low cost." };
    return { note: "Only if your bank is in a SEPA country (e.g. Switzerland, Norway) and can send euros." };
  }
  // usd-swift
  if (region === "other")
    return { badge: "Recommended", note: "Send US dollars from any bank worldwide. Your bank converts your currency for you." };
  return { note: "Use this if your invoice is in USD or your bank can't send euros. International wire fees may be higher." };
}

export type UsTransferType = "ach" | "wire";

const FEES_STEP =
  "If your bank asks who pays the fees, choose “SHA” (shared). Send the invoice amount only. You don't need to add anything to cover our fees.";

export function getSteps(
  method: MethodId,
  region: RegionId,
  usType: UsTransferType = "ach"
): string[] {
  if (method === "usd-local") {
    if (usType === "wire") {
      return [
        "In your bank's app or online banking, choose “Send a wire” and pick “Domestic wire”.",
        "Add a new recipient using the details above (account type: Checking). Wires usually also ask for the bank name, bank address and recipient address, which are all included.",
        "Enter the invoice amount in USD.",
        "Put your invoice number in the memo / reference field so we can match your payment.",
        "Review and send. Your bank may charge its own wire fee.",
      ];
    }
    return [
      "In your bank's app or online banking, add a new external account or payee (sometimes called “Send to another bank” or “ACH transfer”).",
      "Enter the account holder name, routing number and account number above. If asked for the account type, choose “Checking”.",
      "Enter the invoice amount in USD.",
      "Put your invoice number in the memo / reference field so we can match your payment.",
      "Review and send. ACH transfers are usually free for the sender.",
    ];
  }

  if (method === "usd-swift") {
    return [
      "In your bank's app or online banking, choose “International payment”, “International wire” or “SWIFT transfer”.",
      region === "uk"
        ? "Choose USD (US dollars) as the currency to send. Your bank converts from GBP for you."
        : "Choose USD (US dollars) as the currency to send, even if your account is in another currency. Your bank converts it for you.",
      "Add a new recipient using the details above, including the SWIFT/BIC code and bank address. If your bank asks for a routing or ABA number, use the one above.",
      "Enter the invoice amount in USD and put your invoice number in the reference field.",
      FEES_STEP,
    ];
  }

  // eur-sepa
  return [
    region === "uk"
      ? "In your bank's app, choose “International payment” (or “Pay someone abroad”) and pick EUR (euros) as the currency. Choose SEPA if your bank offers it."
      : "In your bank's app or online banking, choose “New transfer” or “SEPA transfer”.",
    "Add a new recipient using the beneficiary name, IBAN and BIC above.",
    "Enter the invoice amount in EUR and put your invoice number in the reference field.",
    region === "uk"
      ? FEES_STEP
      : "Review and send. SEPA transfers are usually free or very low cost.",
  ];
}

export function isRegion(v: string | null): v is RegionId {
  return v === "us" || v === "uk" || v === "eu" || v === "other";
}

export function isMethod(v: string | null): v is MethodId {
  return v === "usd-local" || v === "usd-swift" || v === "eur-sepa";
}
