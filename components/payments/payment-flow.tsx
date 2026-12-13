"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  METHODS,
  REGIONS,
  getMethodNote,
  getSteps,
  isMethod,
  isRegion,
  type MethodId,
  type RegionId,
  type UsTransferType,
} from "./methods";
import { COINS, NETWORKS, findCoin, getCryptoSteps, type NetworkId } from "./crypto";
import { CardBrands, CurrencyFlag, RegionFlag } from "./icons";

type Coin = (typeof COINS)[number];

/* ------------------------------------------------------------------ */
/* Turnstile loader                                                    */
/* ------------------------------------------------------------------ */

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  execute: (idOrEl: string | HTMLElement) => void;
  reset: (id?: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const TURNSTILE_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let turnstilePromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (typeof window === "undefined") return Promise.reject();
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!turnstilePromise) {
    turnstilePromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = TURNSTILE_SRC;
      s.async = true;
      s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject());
      s.onerror = () => {
        turnstilePromise = null;
        reject();
      };
      document.head.appendChild(s);
    });
  }
  return turnstilePromise;
}

/* ------------------------------------------------------------------ */
/* Icons & small pieces                                                */
/* ------------------------------------------------------------------ */

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="5" y="5" width="8.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3 10.5V3.5A1 1 0 0 1 4 2.5h6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="4" y="9" width="12" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2.5" y="4.5" width="15" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2.5 8h15M5.5 12.5h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CoinIcon({ coin, size = 44 }: { coin: Coin; size?: number }) {
  return (
    <Image
      src={coin.icon}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full"
      style={{ width: size, height: size }}
    />
  );
}

function NetworkIcon({ network, size = 44 }: { network: NetworkId; size?: number }) {
  return (
    <Image
      src={NETWORKS[network].icon}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full"
      style={{ width: size, height: size }}
    />
  );
}

/** Thin divider rule, optionally with a centered label. */
function DashedRule({ label, className = "" }: { label?: string; className?: string }) {
  if (!label) return <hr className={`border-0 border-t border-neutral-200 ${className}`} />;
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="h-px flex-1 bg-neutral-200" aria-hidden="true" />
      <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-400">{label}</span>
      <span className="h-px flex-1 bg-neutral-200" aria-hidden="true" />
    </div>
  );
}

function BackButton({ onClick, label = "Back" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900"
    >
      <span aria-hidden="true">&larr;</span> {label}
    </button>
  );
}

function StepHeading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-nacelle text-2xl font-semibold tracking-tight text-neutral-950 md:text-[1.7rem]">
        {title}
      </h2>
      {sub && <p className="mt-1.5 text-sm text-neutral-500">{sub}</p>}
    </div>
  );
}

function Progress({ step, labels }: { step: 1 | 2 | 3; labels: [string, string, string] }) {
  return (
    <ol
      className="mb-7 flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-6"
      aria-label="Progress"
    >
      {labels.map((label, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        const done = n < step;
        const current = n === step;
        return (
          <li key={label} className="flex items-center gap-2">
            <span
              aria-current={current ? "step" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                current
                  ? "bg-neutral-950 text-white"
                  : done
                    ? "border border-neutral-200 bg-white text-neutral-700"
                    : "border border-neutral-200 bg-white text-neutral-400"
              }`}
            >
              {done ? (
                <CheckIcon className="h-3 w-3 text-orange-500" />
              ) : (
                <span className={current ? "text-orange-400" : ""}>{n}</span>
              )}
              {label}
            </span>
            {i < labels.length - 1 && (
              <span className="h-px w-4 bg-neutral-200" aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const doCopy = async (key: string, text: string) => {
    if (await copyText(text)) {
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800);
    }
  };
  return { copied, doCopy };
}

const tile =
  "group flex w-full items-center gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-left transition hover:border-neutral-300 hover:bg-white hover:shadow-[0_2px_12px_-4px_rgba(0,0,0,0.12)] sm:p-5";

function TileArrow() {
  return (
    <span className="self-center text-neutral-300 transition group-hover:translate-x-0.5 group-hover:text-neutral-900">
      <ArrowRight />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Main flow                                                           */
/* ------------------------------------------------------------------ */

export default function PaymentFlow({ siteKey }: { siteKey: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const go = useCallback(
    (next: Record<string, string | undefined>) => {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(next)) if (v) qs.set(k, v);
      const q = qs.toString();
      router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [router, pathname]
  );

  // Crypto route: ?coin=usdt&network=tron
  const coin = findCoin(params.get("coin"));
  if (coin) {
    const netParam = params.get("network");
    const network = coin.networks.find((n) => n.id === netParam) ?? null;
    const step: 2 | 3 = network ? 3 : 2;
    return (
      <div>
        <Progress step={step} labels={["Coin", "Network", "Address"]} />
        {step === 2 ? (
          <NetworkStep
            coin={coin}
            onBack={() => go({})}
            onPick={(n) => go({ coin: coin.id, network: n })}
          />
        ) : (
          <CryptoDetailsStep
            key={`${coin.id}-${network!.id}`}
            coin={coin}
            network={network!}
            onBack={() => go({ coin: coin.id })}
          />
        )}
      </div>
    );
  }

  // Bank route: ?from=uk&method=eur-sepa
  const fromParam = params.get("from");
  const methodParam = params.get("method");
  const region = isRegion(fromParam) ? REGIONS.find((r) => r.id === fromParam)! : null;
  const method: MethodId | null = isMethod(methodParam) ? methodParam : null;
  const step: 1 | 2 | 3 = !region ? 1 : !method ? 2 : 3;

  return (
    <div>
      <Progress step={step} labels={step === 1 ? ["Start", "Method", "Details"] : ["Location", "Method", "Details"]} />

      {step === 1 && (
        <div>
          <StepHeading
            title="How are you paying?"
            sub="Pick your country for a bank transfer, or pay with crypto."
          />

          <DashedRule label="Bank transfer" className="mb-4" />
          <div className="grid gap-3 sm:grid-cols-2">
            {REGIONS.map((r) => (
              <button key={r.id} type="button" onClick={() => go({ from: r.id })} className={tile}>
                <RegionFlag region={r.id} />
                <span className="flex-1">
                  <span className="block font-medium text-neutral-900">{r.title}</span>
                  <span className="block text-sm text-neutral-500">{r.hint}</span>
                </span>
                <TileArrow />
              </button>
            ))}
          </div>

          <DashedRule label="Or pay with crypto" className="mb-4 mt-8" />
          <div className="grid gap-3 sm:grid-cols-2">
            {COINS.map((c) => (
              <button key={c.id} type="button" onClick={() => go({ coin: c.id })} className={tile}>
                <CoinIcon coin={c} />
                <span className="flex-1">
                  <span className="block font-medium text-neutral-900">
                    {c.symbol} <span className="font-normal text-neutral-400">· {c.name}</span>
                  </span>
                  <span className="block text-sm text-neutral-500">
                    {c.networks.map((n) => NETWORKS[n.id].name).join(", ")}
                  </span>
                </span>
                <TileArrow />
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && region && (
        <MethodStep
          key={region.id}
          region={region.id}
          regionTitle={region.title}
          methods={region.methods}
          onBack={() => go({})}
          onPick={(m) => go({ from: region.id, method: m })}
        />
      )}

      {step === 3 && region && method && (
        <DetailsStep
          key={`${region.id}-${method}`}
          region={region.id}
          method={method}
          siteKey={siteKey}
          onBack={() => go({ from: region.id })}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Bank step 2: method (card + bank options)                           */
/* ------------------------------------------------------------------ */

function MethodStep({
  region,
  regionTitle,
  methods,
  onBack,
  onPick,
}: {
  region: RegionId;
  regionTitle: string;
  methods: MethodId[];
  onBack: () => void;
  onPick: (m: MethodId) => void;
}) {
  const [cardNotice, setCardNotice] = useState(false);
  const where =
    region === "other" ? "outside the US, UK & Europe" : region === "eu" ? "Europe" : `the ${regionTitle}`;

  return (
    <div>
      <BackButton onClick={onBack} label="Change location" />
      <StepHeading title="How would you like to pay?" sub={`Paying from ${where}.`} />

      <div className="grid gap-3">
        {/* Card option: always unavailable, steers to bank transfer */}
        <button
          type="button"
          onClick={() => setCardNotice(true)}
          aria-expanded={cardNotice}
          className={`${tile} items-start`}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700">
            <CardIcon />
          </span>
          <span className="flex-1">
            <span className="block font-medium text-neutral-900">Credit or debit card</span>
            <span className="mt-2 block">
              <CardBrands />
            </span>
          </span>
        </button>

        <div aria-live="polite" className="empty:hidden">
          {cardNotice && (
            <div className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-orange-500" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-medium text-neutral-900">Card payments are unavailable right now.</p>
                <p className="mt-0.5 text-neutral-600">
                  Please use one of the bank transfers below instead. It only takes a few minutes, and there are no
                  extra fees on our side.
                </p>
                <button
                  type="button"
                  onClick={() => onPick(methods[0])}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-neutral-950 px-4 py-2 text-xs font-medium text-white transition hover:bg-neutral-800"
                >
                  Continue with bank transfer
                  <ArrowRight />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setCardNotice(false)}
                aria-label="Dismiss"
                className="text-neutral-400 transition hover:text-neutral-700"
              >
                &times;
              </button>
            </div>
          )}
        </div>

        <DashedRule label="Bank transfer" className="my-1" />

        {methods.map((m) => {
          const info = METHODS[m];
          const note = getMethodNote(region, m);
          return (
            <button key={m} type="button" onClick={() => onPick(m)} className={`${tile} items-start`}>
              <CurrencyFlag method={m} />
              <span className="flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-neutral-900">{info.title}</span>
                  {note.badge && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-600 ring-1 ring-orange-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden="true" />
                      {note.badge}
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-sm text-neutral-500">{note.note}</span>
                <span className="mt-2 block text-xs text-neutral-400">
                  {info.rail} · {info.speed}
                </span>
              </span>
              <TileArrow />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared receipt pieces                                               */
/* ------------------------------------------------------------------ */

function StepsList({ steps }: { steps: string[] }) {
  return (
    <div className="rounded-2xl border border-neutral-200 p-4 sm:p-5">
      <h3 className="mb-3 border-b border-neutral-200 pb-3 text-sm font-medium text-neutral-900">
        How to send your payment
      </h3>
      <ol className="divide-y divide-neutral-200">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3 py-2.5 text-sm text-neutral-600 first:pt-1 last:pb-0">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-[11px] font-semibold text-white">
              {i + 1}
            </span>
            <span className="pt-0.5">{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CopyRow({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <dt className="text-xs text-neutral-500">{label}</dt>
        <dd className="mt-0.5 break-all font-mono text-sm text-neutral-950">{value}</dd>
      </div>
      <button
        type="button"
        onClick={onCopy}
        aria-label={`Copy ${label}`}
        className={`shrink-0 rounded-full p-2 transition ${
          copied
            ? "border border-green-200 bg-green-50 text-green-600"
            : "border border-neutral-200 text-neutral-500 hover:border-neutral-300 hover:text-neutral-950"
        }`}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
    </div>
  );
}

function ContactLine() {
  return (
    <p className="mt-6 border-t border-neutral-200 pt-5 text-center text-xs text-neutral-500">
      Questions about your payment?{" "}
      <Link href="/contact" className="font-medium text-neutral-900 underline underline-offset-4 hover:text-orange-600">
        Contact us
      </Link>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Bank step 3: details                                                */
/* ------------------------------------------------------------------ */

type Field = { label: string; value: string };

const FROM_LABEL: Record<RegionId, string> = {
  us: "Paying from the United States",
  uk: "Paying from the United Kingdom",
  eu: "Paying from Europe",
  other: "Paying from outside the US, UK & Europe",
};

function DetailsStep({
  region,
  method,
  siteKey,
  onBack,
}: {
  region: RegionId;
  method: MethodId;
  siteKey: string;
  onBack: () => void;
}) {
  const info = METHODS[method];
  const [usType, setUsType] = useState<UsTransferType>("ach");
  const [status, setStatus] = useState<"idle" | "verifying" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Field[] | null>(null);
  const { copied, doCopy } = useCopy();

  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  useEffect(() => {
    loadTurnstile().catch(() => {});
    return () => {
      if (widgetId.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetId.current);
        } catch {}
      }
    };
  }, []);

  const fetchDetails = useCallback(
    async (token: string) => {
      try {
        const res = await fetch("/api/payment-details", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ method, token }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Something went wrong.");
        setFields(data.fields);
        setStatus("done");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
        setStatus("error");
        if (widgetId.current) window.turnstile?.reset(widgetId.current);
      }
    },
    [method]
  );

  const reveal = async () => {
    setError("");
    setStatus("verifying");
    try {
      const ts = await loadTurnstile();
      if (!widgetRef.current) return;
      if (!widgetId.current) {
        widgetId.current = ts.render(widgetRef.current, {
          sitekey: siteKey,
          execution: "execute",
          appearance: "interaction-only",
          theme: "light",
          callback: (token: string) => fetchDetails(token),
          "error-callback": () => {
            setError("We couldn't verify your browser. Please try again.");
            setStatus("error");
          },
          "expired-callback": () => {
            if (widgetId.current) ts.reset(widgetId.current);
          },
        });
      }
      ts.execute(widgetId.current);
    } catch {
      setError(
        "The security check couldn't load. Please disable any ad or script blockers for this page and try again."
      );
      setStatus("error");
    }
  };

  const allText = fields
    ? [`${info.title} (${info.rail})`, ...fields.map((f) => `${f.label}: ${f.value}`)].join("\n")
    : "";

  return (
    <div>
      <BackButton onClick={onBack} label="Change method" />

      {/* Summary (receipt header) */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden="true" />
            {FROM_LABEL[region]}
          </p>
          <h2 className="mt-1.5 font-nacelle text-2xl font-semibold tracking-tight text-neutral-950 md:text-[1.7rem]">
            {info.title}
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            {info.rail} · {info.speed}
          </p>
        </div>
        <CurrencyFlag method={method} size={40} />
      </div>

      {/* US: ACH vs wire */}
      {method === "usd-local" && (
        <div className="mb-5">
          <div className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 p-1" role="tablist">
            {(["ach", "wire"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={usType === t}
                onClick={() => setUsType(t)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  usType === t ? "bg-neutral-950 text-white" : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                {t === "ach" ? "ACH transfer" : "Domestic wire"}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            {usType === "ach"
              ? "Recommended. Usually free for you. Instant (FedNow) transfers use the same details if your bank offers them."
              : "Arrives the same business day. Minimum $20, and your bank may charge its own wire fee."}
          </p>
        </div>
      )}

      {/* Details */}
      <div className="mb-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-sm font-medium text-neutral-900">Account details</h3>
          {fields && (
            <button
              type="button"
              onClick={() => doCopy("__all", allText)}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-neutral-300 hover:text-neutral-950"
            >
              {copied === "__all" ? <CheckIcon className="h-4 w-4 text-green-600" /> : <CopyIcon />}
              {copied === "__all" ? "Copied" : "Copy all"}
            </button>
          )}
        </div>

        {!fields ? (
          <div className="flex flex-col items-center rounded-xl border border-neutral-200 bg-white px-4 py-8 text-center">
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
              <LockIcon />
            </span>
            <p className="mb-5 max-w-sm text-sm text-neutral-500">
              For security, account details are shown after a quick automatic check.
            </p>
            <button
              type="button"
              onClick={reveal}
              disabled={status === "verifying"}
              className="inline-flex h-11 w-full max-w-xs items-center justify-center rounded-full bg-neutral-950 px-6 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:cursor-wait disabled:opacity-70"
            >
              {status === "verifying" ? "Checking…" : "Reveal payment details"}
            </button>
            <div ref={widgetRef} className="mt-4 empty:hidden" />
            {status === "error" && (
              <p className="mt-3 max-w-sm text-sm text-red-600" role="alert">
                {error}
              </p>
            )}
          </div>
        ) : (
          <dl className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white px-4">
            {fields.map((f) => (
              <CopyRow
                key={f.label}
                label={f.label}
                value={f.value}
                copied={copied === f.label}
                onCopy={() => doCopy(f.label, f.value)}
              />
            ))}
          </dl>
        )}
      </div>

      <StepsList steps={getSteps(method, region, usType)} />
      <ContactLine />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Crypto step 2: network                                              */
/* ------------------------------------------------------------------ */

function NetworkStep({
  coin,
  onBack,
  onPick,
}: {
  coin: Coin;
  onBack: () => void;
  onPick: (n: NetworkId) => void;
}) {
  return (
    <div>
      <BackButton onClick={onBack} label="Change coin" />
      <StepHeading
        title={`Which network will you send ${coin.symbol} on?`}
        sub="Pick the network your wallet or exchange will use. It must match exactly."
      />
      <div className="grid gap-3">
        {coin.networks.map((n, i) => {
          const net = NETWORKS[n.id];
          return (
            <button key={n.id} type="button" onClick={() => onPick(n.id)} className={tile}>
              <NetworkIcon network={n.id} />
              <span className="flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-neutral-900">
                    {net.name} <span className="font-normal text-neutral-400">· {net.standard}</span>
                  </span>
                  {coin.networks.length > 1 && i === 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-600 ring-1 ring-orange-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden="true" />
                      Recommended
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-xs text-neutral-400">
                  {net.fees} · {net.speed}
                </span>
              </span>
              <TileArrow />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Crypto step 3: address + QR                                         */
/* ------------------------------------------------------------------ */

function CryptoDetailsStep({
  coin,
  network,
  onBack,
}: {
  coin: Coin;
  network: Coin["networks"][number];
  onBack: () => void;
}) {
  const net = NETWORKS[network.id];
  const { copied, doCopy } = useCopy();

  return (
    <div>
      <BackButton onClick={onBack} label="Change network" />

      {/* Summary (receipt header) */}
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" aria-hidden="true" />
            Paying with crypto
          </p>
          <h2 className="mt-1.5 font-nacelle text-2xl font-semibold tracking-tight text-neutral-950 md:text-[1.7rem]">
            {coin.symbol} on {net.name}
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            {net.standard} · {net.speed}
          </p>
        </div>
        <span className="relative">
          <CoinIcon coin={coin} size={40} />
          <span className="absolute -bottom-1 -right-1 rounded-full ring-2 ring-white">
            <NetworkIcon network={network.id} size={18} />
          </span>
        </span>
      </div>

      {network.placeholder && (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <p className="font-medium">Example address. Not live yet, so please don&apos;t send funds to it.</p>
          <p className="mt-0.5 text-red-600">Contact us for the current address.</p>
        </div>
      )}

      {/* Address + QR */}
      <div className="mb-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
        <h3 className="mb-4 border-b border-neutral-200 pb-3 text-sm font-medium text-neutral-900">
          Wallet address
        </h3>
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <div className="shrink-0 rounded-xl border border-neutral-200 bg-white p-3">
            <QRCodeSVG value={network.address} size={148} marginSize={0} aria-label={`QR code for ${coin.symbol} address`} />
          </div>
          <dl className="w-full min-w-0 flex-1 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white px-4">
            <CopyRow
              label={`${coin.symbol} address (${net.name})`}
              value={network.address}
              copied={copied === "address"}
              onCopy={() => doCopy("address", network.address)}
            />
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-neutral-500">Coin</dt>
              <dd className="text-neutral-950">{coin.symbol} · {coin.name}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3 text-sm">
              <dt className="text-neutral-500">Network</dt>
              <dd className="text-neutral-950">{net.name} ({net.standard})</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm">
        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-orange-500" aria-hidden="true" />
        <p className="text-neutral-700">
          Send only <strong className="font-medium text-neutral-950">{coin.symbol}</strong> on the{" "}
          <strong className="font-medium text-neutral-950">{net.name} ({net.standard})</strong> network to this address.
          Sending another coin, or using a different network, can mean the funds are lost permanently.
        </p>
      </div>

      <StepsList steps={getCryptoSteps(coin, network.id)} />
      <ContactLine />
    </div>
  );
}
