// Crypto payment options. Wallet addresses are meant to be shared publicly,
// so they live here rather than in environment variables.
//
// Every address below was checked against the QR code in the wallet app and
// validated with its network's checksum. If you add or change one, paste it
// exactly as the wallet shows it for that coin + network. While `placeholder`
// is true the page shows a "don't send" warning on that address.
import type { StaticImageData } from "next/image";
import usdtIcon from "cryptocurrency-icons/svg/color/usdt.svg";
import usdcIcon from "cryptocurrency-icons/svg/color/usdc.svg";
import btcIcon from "cryptocurrency-icons/svg/color/btc.svg";
import ethIcon from "cryptocurrency-icons/svg/color/eth.svg";
import trxIcon from "cryptocurrency-icons/svg/color/trx.svg";
import solIcon from "cryptocurrency-icons/svg/color/sol.svg";
import maticIcon from "cryptocurrency-icons/svg/color/matic.svg";
import bnbIcon from "cryptocurrency-icons/svg/color/bnb.svg";

export type CoinId = "usdt" | "usdc" | "btc" | "eth";
export type NetworkId = "tron" | "ethereum" | "solana" | "polygon" | "bitcoin" | "bsc";

export const NETWORKS: Record<
  NetworkId,
  { name: string; standard: string; icon: StaticImageData; fees: "Low fees" | "Higher fees" | "Fees vary"; speed: string }
> = {
  tron: { name: "Tron", standard: "TRC-20", icon: trxIcon, fees: "Low fees", speed: "Usually 1–3 minutes" },
  ethereum: { name: "Ethereum", standard: "ERC-20", icon: ethIcon, fees: "Higher fees", speed: "Usually 1–5 minutes" },
  solana: { name: "Solana", standard: "SPL", icon: solIcon, fees: "Low fees", speed: "Usually under a minute" },
  polygon: { name: "Polygon", standard: "PoS", icon: maticIcon, fees: "Low fees", speed: "Usually 1–3 minutes" },
  bitcoin: { name: "Bitcoin", standard: "BTC network", icon: btcIcon, fees: "Fees vary", speed: "Usually 10–60 minutes" },
  bsc: { name: "BNB Smart Chain", standard: "BEP-20", icon: bnbIcon, fees: "Low fees", speed: "Usually under a minute" },
};

export const COINS: {
  id: CoinId;
  name: string;
  symbol: string;
  icon: StaticImageData;
  stable: boolean;
  hint: string;
  networks: { id: NetworkId; address: string; placeholder: boolean }[];
}[] = [
  {
    id: "usdt",
    name: "Tether",
    symbol: "USDT",
    icon: usdtIcon,
    stable: true,
    hint: "Stablecoin · 1 USDT ≈ 1 USD",
    networks: [
      { id: "tron", address: "TZBiMEBQxWpxdnbyEZZNYUnxmf37chBFmM", placeholder: false },
      { id: "solana", address: "FfXhDk6jSF1s12RvGwtry5c5uq1U4aZc7iLJ5yapAZnm", placeholder: false },
      // BSC goes to the Binance spot wallet (all other addresses are Kast).
      { id: "bsc", address: "0xc888cfb057e74ce885f66dc32582ca42a199ca78", placeholder: false },
      { id: "ethereum", address: "0x502CF44349bcB4E4BA866c004a936A1E278F3055", placeholder: false },
    ],
  },
  {
    id: "usdc",
    name: "USD Coin",
    symbol: "USDC",
    icon: usdcIcon,
    stable: true,
    hint: "Stablecoin · 1 USDC ≈ 1 USD",
    networks: [
      { id: "solana", address: "FfXhDk6jSF1s12RvGwtry5c5uq1U4aZc7iLJ5yapAZnm", placeholder: false },
      { id: "polygon", address: "0x502CF44349bcB4E4BA866c004a936A1E278F3055", placeholder: false },
      { id: "ethereum", address: "0x502CF44349bcB4E4BA866c004a936A1E278F3055", placeholder: false },
    ],
  },
  {
    id: "btc",
    name: "Bitcoin",
    symbol: "BTC",
    icon: btcIcon,
    stable: false,
    hint: "Send the USD value at today's rate",
    networks: [{ id: "bitcoin", address: "bc1qjdnu26cspeawnqacmv2kj4r8n69ygjw5m97m6y", placeholder: false }],
  },
  {
    id: "eth",
    name: "Ether",
    symbol: "ETH",
    icon: ethIcon,
    stable: false,
    hint: "Send the USD value at today's rate",
    networks: [{ id: "ethereum", address: "0x502CF44349bcB4E4BA866c004a936A1E278F3055", placeholder: false }],
  },
];

export function findCoin(id: string | null) {
  return COINS.find((c) => c.id === id) ?? null;
}

export function getCryptoSteps(coin: (typeof COINS)[number], network: NetworkId): string[] {
  const net = NETWORKS[network];
  return [
    `Open your crypto wallet or exchange and choose “Send” or “Withdraw” ${coin.symbol}.`,
    `Select the ${net.name} (${net.standard}) network. It must match exactly.`,
    "Scan the QR code or paste the address above. After pasting, check that the first and last few characters match.",
    coin.stable
      ? `Enter the invoice amount in ${coin.symbol} (1 ${coin.symbol} ≈ 1 USD).`
      : `Convert your invoice amount to ${coin.symbol} at the current rate and enter that amount.`,
    "Send it. If you'd like us to confirm receipt sooner, share the transaction ID with us via the contact page.",
  ];
}
