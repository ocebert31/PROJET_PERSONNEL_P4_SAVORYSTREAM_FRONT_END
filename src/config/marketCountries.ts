import type { MarketCountry } from "../types/localisation";

export const MARKET_COUNTRY_STORAGE_KEY = "savorystream.market.country";

/** Aligné sur config/country_vat_currency.yml (backend). */
export const MARKET_COUNTRIES: MarketCountry[] = [
  { alpha2: "FR", label: "France", currency: "EUR", localeTagForOverride: "fr-FR" },
  { alpha2: "DE", label: "Allemagne", currency: "EUR", localeTagForOverride: "fr-DE" },
  { alpha2: "BE", label: "Belgique", currency: "EUR", localeTagForOverride: "fr-BE" },
  { alpha2: "ES", label: "Espagne", currency: "EUR", localeTagForOverride: "fr-ES" },
  { alpha2: "IT", label: "Italie", currency: "EUR", localeTagForOverride: "fr-IT" },
  { alpha2: "PT", label: "Portugal", currency: "EUR", localeTagForOverride: "fr-PT" },
  { alpha2: "NL", label: "Pays-Bas", currency: "EUR", localeTagForOverride: "fr-NL" },
  { alpha2: "AT", label: "Autriche", currency: "EUR", localeTagForOverride: "fr-AT" },
  { alpha2: "IE", label: "Irlande", currency: "EUR", localeTagForOverride: "fr-IE" },
  { alpha2: "LU", label: "Luxembourg", currency: "EUR", localeTagForOverride: "fr-LU" },
  { alpha2: "FI", label: "Finlande", currency: "EUR", localeTagForOverride: "fr-FI" },
  { alpha2: "GR", label: "Grèce", currency: "EUR", localeTagForOverride: "fr-GR" },
  { alpha2: "MC", label: "Monaco", currency: "EUR", localeTagForOverride: "fr-MC" },
  { alpha2: "GB", label: "Royaume-Uni", currency: "GBP", localeTagForOverride: "en-GB" },
  { alpha2: "CH", label: "Suisse", currency: "CHF", localeTagForOverride: "fr-CH" },
  { alpha2: "US", label: "États-Unis", currency: "USD", localeTagForOverride: "en-US" },
  { alpha2: "CA", label: "Canada", currency: "CAD", localeTagForOverride: "en-CA" },
];

const byAlpha2 = new Map(MARKET_COUNTRIES.map((c) => [c.alpha2, c]));

export function findMarketCountry(alpha2: string): MarketCountry | undefined {
  return byAlpha2.get(alpha2.toUpperCase());
}
