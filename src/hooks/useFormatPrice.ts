import { useCallback } from "react";
import { useMarket } from "../context/marketContext";

const DEFAULT_LOCALE_TAG = "fr-FR";

export function formatCurrency(
  amount: number,
  currency: string,
  localeTag: string = DEFAULT_LOCALE_TAG,
): string {
  const code = currency.trim().toUpperCase();
  if (!code) {
    return `${amount.toFixed(2)}`;
  }

  try {
    return new Intl.NumberFormat(localeTag, {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${code}`;
  }
}

export function useFormatPrice() {
  const { displayCurrency, localeTag } = useMarket();

  return useCallback(
    (amount: number) => formatCurrency(amount, displayCurrency, localeTag),
    [displayCurrency, localeTag],
  );
}
