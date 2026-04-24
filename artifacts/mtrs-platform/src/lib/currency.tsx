import { useSiteSettings } from "./site-settings";

export function useCurrency() {
  const settings = useSiteSettings();
  const symbol = settings.currency_symbol || "$";
  const currency = settings.currency || "USD";
  const shippingCost = parseFloat(settings.shipping_cost || "0") || 0;
  const codEnabled = settings.payment_cod_enabled !== "false";
  const bankEnabled = settings.payment_bank_enabled === "true";
  const bankDetails = settings.payment_bank_details || "";

  const formatPrice = (amount: number): string => {
    const fixed = amount.toFixed(2);
    return `${symbol}${fixed}`;
  };

  return { symbol, currency, formatPrice, shippingCost, codEnabled, bankEnabled, bankDetails };
}
