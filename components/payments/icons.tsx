// Flags and card-brand logos for the payments page.
// Flags: country-flag-icons (MIT). Card logos: react-svg-credit-card-payment-icons (MIT).
import FlagUS from "country-flag-icons/react/1x1/US";
import FlagGB from "country-flag-icons/react/1x1/GB";
import FlagEU from "country-flag-icons/react/1x1/EU";
import { VisaFlatRoundedIcon } from "react-svg-credit-card-payment-icons/visa";
import { MastercardFlatRoundedIcon } from "react-svg-credit-card-payment-icons/mastercard";
import { AmericanExpressFlatRoundedIcon } from "react-svg-credit-card-payment-icons/americanexpress";
import { DiscoverFlatRoundedIcon } from "react-svg-credit-card-payment-icons/discover";
import type { MethodId, RegionId } from "./methods";

function GlobeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21M12 3C9.5 5.5 8.2 8.5 8.2 12s1.3 6.5 3.8 9" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function BankIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 9.5 12 4l9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Round flag (or globe) for a region. */
export function RegionFlag({ region, size = 44 }: { region: RegionId; size?: number }) {
  const style = { width: size, height: size };
  const cls = "shrink-0 overflow-hidden rounded-full ring-1 ring-black/10";
  if (region === "other") {
    return (
      <span className={`${cls} flex items-center justify-center bg-neutral-950 text-white`} style={style}>
        <GlobeIcon className="h-1/2 w-1/2" />
      </span>
    );
  }
  const Flag = region === "us" ? FlagUS : region === "uk" ? FlagGB : FlagEU;
  return (
    <span className={cls} style={style}>
      <Flag title="" className="h-full w-full" />
    </span>
  );
}

/** Round flag for a method's currency, with a small currency tag. */
export function CurrencyFlag({ method, size = 44 }: { method: MethodId; size?: number }) {
  const eur = method === "eur-sepa";
  const Flag = eur ? FlagEU : FlagUS;
  return (
    <span className="relative shrink-0" style={{ width: size, height: size }}>
      <span className="block h-full w-full overflow-hidden rounded-full ring-1 ring-black/10">
        <Flag title="" className="h-full w-full" />
      </span>
      <span className="absolute -bottom-1 -right-1.5 rounded-full bg-neutral-950 px-1.5 py-px text-[9px] font-semibold leading-tight text-white ring-2 ring-white">
        {eur ? "EUR" : "USD"}
      </span>
    </span>
  );
}

const BRANDS = [
  { name: "Visa", Icon: VisaFlatRoundedIcon },
  { name: "Mastercard", Icon: MastercardFlatRoundedIcon },
  { name: "American Express", Icon: AmericanExpressFlatRoundedIcon },
  { name: "Discover", Icon: DiscoverFlatRoundedIcon },
];

/** Row of card-brand logos. */
export function CardBrands({ width = 38 }: { width?: number }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {BRANDS.map(({ name, Icon }) => (
        <span key={name} className="inline-flex rounded-[5px] ring-1 ring-black/10" title={name}>
          <Icon width={width} aria-label={name} role="img" />
        </span>
      ))}
    </span>
  );
}
