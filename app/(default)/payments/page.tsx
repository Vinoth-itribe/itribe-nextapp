import { Suspense } from "react";
import Link from "next/link";
import PaymentFlow from "@/components/payments/payment-flow";
import Image from "next/image";
import { CardBrands, RegionFlag } from "@/components/payments/icons";
import { COINS } from "@/components/payments/crypto";

export const metadata = {
  title: "Make a payment - Inboundtribe",
  description: "Find the right way to send your payment to Inboundtribe.",
  robots: { index: false, follow: false, nocache: true },
};

// Cloudflare's public "always passes" test key, used only when running locally
// without a real key configured.
const DEV_TEST_SITE_KEY = "1x00000000000000000000AA";

const SIDE_CARDS = [
  {
    title: "No extra fees",
    text: "Send the invoice amount only. We cover our side of the transfer fees.",
  },
  {
    title: "Details kept private",
    text: "Account details are never published on this page. They're shown only after a quick automatic check.",
  },
];

export default function Payments() {
  const siteKey =
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    (process.env.NODE_ENV !== "production" ? DEV_TEST_SITE_KEY : "");

  return (
    <section className="relative overflow-hidden">
      {/* Black → orange → black backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(180deg, var(--color-gray-950) 0%, #0c0908 22%, #2a1108 38%, #7c2d12 52%, #c2410c 62%, #9a3412 74%, #3a1609 86%, var(--color-gray-950) 100%)",
        }}
      />
      {/* Soft orange glow behind the card */}
      <div
        className="pointer-events-none absolute left-1/2 top-[45%] h-[420px] w-[1000px] -translate-x-1/2 rounded-full opacity-50 blur-3xl"
        aria-hidden="true"
        style={{ background: "radial-gradient(closest-side, #ea580c, transparent)" }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Hero */}
        <div className="pb-10 pt-10 text-center md:pb-14 md:pt-16">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 text-xs text-gray-200 backdrop-blur-sm">
            <span className="rounded-full bg-orange-600 px-2 py-0.5 text-[11px] font-medium text-white">Secure</span>
            Bank & crypto payment details
          </span>
          <h1 className="font-nacelle text-4xl font-semibold tracking-tight text-white md:text-6xl">
            Pay us the <span className="text-orange-500">easy way.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-gray-300 md:text-lg">
            Tell us how you're paying and we'll show you exactly where to send it, step by
            step.
          </p>
        </div>

        {/* Steps card + side cards */}
        <div className="grid gap-4 pb-16 md:pb-24 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="self-start rounded-3xl bg-white p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] ring-1 ring-black/5 sm:p-8">
            <Suspense fallback={<div className="h-96" />}>
              <PaymentFlow siteKey={siteKey} />
            </Suspense>
          </div>

          <aside className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {SIDE_CARDS.map((c) => (
              <div key={c.title} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
                <h3 className="border-b border-neutral-200 pb-2.5 font-medium text-neutral-950">{c.title}</h3>
                <p className="mt-2.5 text-sm text-neutral-500">{c.text}</p>
              </div>
            ))}
            <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <h3 className="border-b border-neutral-200 pb-2.5 font-medium text-neutral-950">Need help?</h3>
              <p className="mt-2.5 text-sm text-neutral-500">
                Questions about an invoice or a payment you've sent?
              </p>
              <Link
                href="/contact"
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-neutral-950 hover:text-orange-600"
              >
                Contact us <span aria-hidden="true">&#8599;</span>
              </Link>
            </div>
            <div className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <h3 className="border-b border-neutral-200 pb-2.5 font-medium text-neutral-950">Ways to pay</h3>
              <ul className="divide-y divide-neutral-200 text-sm [&>li]:py-3 [&>li:last-child]:pb-0">
                <li className="flex items-center gap-3">
                  <RegionFlag region="us" size={28} />
                  <span>
                    <span className="block text-neutral-900">US bank transfer</span>
                    <span className="block text-xs text-neutral-500">ACH · Wire · FedNow</span>
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <RegionFlag region="eu" size={28} />
                  <span>
                    <span className="block text-neutral-900">Euro bank transfer</span>
                    <span className="block text-xs text-neutral-500">SEPA</span>
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <RegionFlag region="other" size={28} />
                  <span>
                    <span className="block text-neutral-900">International wire</span>
                    <span className="block text-xs text-neutral-500">SWIFT, in USD</span>
                  </span>
                </li>
                <li>
                  <span className="block text-neutral-900">Crypto</span>
                  <span className="block text-xs text-neutral-500">USDT · USDC · BTC · ETH</span>
                  <span className="mt-2 flex items-center gap-1.5">
                    {COINS.map((c) => (
                      <Image key={c.id} src={c.icon} alt={c.symbol} title={c.symbol} width={26} height={26} className="rounded-full" />
                    ))}
                  </span>
                </li>
                <li>
                  <span className="block text-neutral-900">Cards</span>
                  <span className="mt-2 block">
                    <CardBrands width={34} />
                  </span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
