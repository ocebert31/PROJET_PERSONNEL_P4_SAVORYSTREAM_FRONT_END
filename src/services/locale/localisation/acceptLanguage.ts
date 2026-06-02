import { findMarketCountry, MARKET_COUNTRY_STORAGE_KEY } from "../../../config/marketCountries";

const SUPPORTED_PRIMARY = new Set(["fr", "en"]);
const DEFAULT_ACCEPT_LANGUAGE = "fr-FR";

function isSupportedLanguageTag(tag: string): boolean {
  const primary = tag.split("-")[0]?.toLowerCase();
  return primary !== undefined && SUPPORTED_PRIMARY.has(primary);
}

function normalizeNavigatorTag(tag: string): string {
  const segments = tag.trim().replace(/_/g, "-").split("-").filter(Boolean);
  if (segments.length === 0) return DEFAULT_ACCEPT_LANGUAGE;
  const lang = segments[0].toLowerCase();
  const rest = segments.slice(1).map((s) => (s.length === 2 ? s.toUpperCase() : s));
  return [lang, ...rest].join("-");
}

export function buildAcceptLanguageFromNavigator(
  languages: readonly string[] = typeof navigator !== "undefined" ? navigator.languages : [],
): string {
  for (const raw of languages) {
    const tag = normalizeNavigatorTag(raw);
    if (isSupportedLanguageTag(tag)) {
      return tag;
    }
  }
  return DEFAULT_ACCEPT_LANGUAGE;
}

export function buildAcceptLanguageForCountry(alpha2: string): string {
  const country = findMarketCountry(alpha2);
  if (!country) {
    return DEFAULT_ACCEPT_LANGUAGE;
  }
  return country.localeTagForOverride;
}

export function readStoredMarketCountry(): string | null {
  if (typeof localStorage === "undefined") return null;
  const value = localStorage.getItem(MARKET_COUNTRY_STORAGE_KEY)?.trim().toUpperCase();
  if (!value || !findMarketCountry(value)) return null;
  return value;
}

export function writeStoredMarketCountry(alpha2: string | null): void {
  if (typeof localStorage === "undefined") return;
  if (alpha2 === null) {
    localStorage.removeItem(MARKET_COUNTRY_STORAGE_KEY);
    return;
  }
  localStorage.setItem(MARKET_COUNTRY_STORAGE_KEY, alpha2.toUpperCase());
}

export function resolveAcceptLanguage(options?: {
  storedCountry?: string | null;
  navigatorLanguages?: readonly string[];
}): string {
  const stored = options?.storedCountry ?? readStoredMarketCountry();
  if (stored) {
    return buildAcceptLanguageForCountry(stored);
  }
  return buildAcceptLanguageFromNavigator(options?.navigatorLanguages);
}
