// Lets TypeScript (moduleResolution "node") see the per-brand entry points of
// react-svg-credit-card-payment-icons. The bundler resolves them via the
// package's "exports" field; these lines only point TS at the same type files.
declare module "react-svg-credit-card-payment-icons/visa" {
  export * from "react-svg-credit-card-payment-icons/dist/visa";
}
declare module "react-svg-credit-card-payment-icons/mastercard" {
  export * from "react-svg-credit-card-payment-icons/dist/mastercard";
}
declare module "react-svg-credit-card-payment-icons/americanexpress" {
  export * from "react-svg-credit-card-payment-icons/dist/americanexpress";
}
declare module "react-svg-credit-card-payment-icons/discover" {
  export * from "react-svg-credit-card-payment-icons/dist/discover";
}
