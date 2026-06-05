import { vi } from "vitest";
import type { MarketContextValue } from "../../context/marketContext";

const DEFAULT_STOREFRONT_HEADERS = { "Accept-Language": "fr-FR" };

export function getStableStorefrontHeaders(): Record<string, string> {
  return DEFAULT_STOREFRONT_HEADERS;
}

export function createMockMarketValue(
  overrides: Partial<MarketContextValue> = {},
): MarketContextValue {
  return {
    acceptLanguage: "fr-FR",
    localisations: {
      language: "fr",
      locale_tag: "fr-FR",
      country_alpha2: "FR",
      currency: "EUR",
      vat_rate: "0.2",
      sources: { country: "default_config", language: "default" },
    },
    displayCurrency: "EUR",
    localeTag: "fr-FR",
    countryAlpha2: "FR",
    isAutoMarket: true,
    status: "ready",
    error: null,
    setCountry: vi.fn(),
    getStorefrontHeaders: getStableStorefrontHeaders,
    ...overrides,
  };
}
