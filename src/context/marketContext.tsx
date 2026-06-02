import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { LocalisationsPayload } from "../types/localisation";
import { fetchLocalisations } from "../services/api/localisations/localisationService";
import { readStoredMarketCountry, resolveAcceptLanguage, writeStoredMarketCountry } from "../services/locale/localisation/acceptLanguage";
import { toErrorMessage } from "../errors/toErrorMessage";

export type MarketStatus = "loading" | "ready" | "error";

export type MarketContextValue = {
  acceptLanguage: string;
  localisations: LocalisationsPayload | null;
  displayCurrency: string;
  localeTag: string;
  countryAlpha2: string | null;
  isAutoMarket: boolean;
  status: MarketStatus;
  error: string | null;
  setCountry: (alpha2: string | null) => void;
  getStorefrontHeaders: () => Record<string, string>;
};

const MarketContext = createContext<MarketContextValue | null>(null);

function initialAcceptLanguage(): string {
  return resolveAcceptLanguage({ storedCountry: readStoredMarketCountry() });
}

export function MarketProvider({ children }: { children: ReactNode }) {
  const [storedCountry, setStoredCountry] = useState<string | null>(() => readStoredMarketCountry());
  const [acceptLanguage, setAcceptLanguage] = useState(initialAcceptLanguage);
  const [localisations, setLocalisations] = useState<LocalisationsPayload | null>(null);
  const [status, setStatus] = useState<MarketStatus>("loading");
  const [error, setError] = useState<string | null>(null);

  const syncAcceptLanguage = useCallback((country: string | null) => {
    setStoredCountry(country);
    setAcceptLanguage(resolveAcceptLanguage({ storedCountry: country }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setError(null);

    const load = async () => {
      try {
        const { localisations: loc } = await fetchLocalisations(acceptLanguage);
        if (cancelled) return;
        setLocalisations(loc);
        setStatus("ready");
      } catch (e) {
        if (cancelled) return;
        setLocalisations(null);
        setStatus("error");
        setError(toErrorMessage(e, "Impossible de charger le marché."));
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [acceptLanguage]);

  const setCountry = useCallback(
    (alpha2: string | null) => {
      writeStoredMarketCountry(alpha2);
      syncAcceptLanguage(alpha2);
    },
    [syncAcceptLanguage],
  );

  const getStorefrontHeaders = useCallback(
    (): Record<string, string> => ({ "Accept-Language": acceptLanguage }),
    [acceptLanguage],
  );

  const displayCurrency = localisations?.currency ?? "EUR";
  const localeTag = localisations?.locale_tag ?? "fr-FR";
  const countryAlpha2 = localisations?.country_alpha2 ?? null;

  const value = useMemo<MarketContextValue>(
    () => ({
      acceptLanguage, localisations, displayCurrency, localeTag,
      countryAlpha2, isAutoMarket: storedCountry === null, status,
      error, setCountry, getStorefrontHeaders,
    }),
    [
      acceptLanguage, localisations, displayCurrency, localeTag,
      countryAlpha2, storedCountry, status,
      error, setCountry, getStorefrontHeaders,
    ],
  );
  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarket(): MarketContextValue {
  const ctx = useContext(MarketContext);
  if (!ctx) {
    throw new Error("useMarket must be used within MarketProvider");
  }
  return ctx;
}
