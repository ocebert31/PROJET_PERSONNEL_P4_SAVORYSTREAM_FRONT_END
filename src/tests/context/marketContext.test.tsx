import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import type { ReactNode } from "react";
import { MarketProvider, useMarket } from "../../context/marketContext";
import * as localisationService from "../../services/api/localisations/localisationService";
import { MARKET_COUNTRY_STORAGE_KEY } from "../../config/marketCountries";
import { buildAcceptLanguageForCountry } from "../../services/locale/localisation/acceptLanguage";

vi.mock("../../services/api/localisations/localisationService", () => ({
  fetchLocalisations: vi.fn(),
}));

const fetchLocalisationsMock = vi.mocked(localisationService.fetchLocalisations);

const defaultLocalisations = {
  language: "fr",
  locale_tag: "fr-FR",
  country_alpha2: "FR",
  currency: "EUR",
  vat_rate: "0.2",
  sources: { country: "default_config", language: "default" },
};

const usLocalisations = {
  language: "en",
  locale_tag: "en-US",
  country_alpha2: "US",
  currency: "USD",
  vat_rate: "0",
  eur_to_currency_rate: "1.08",
  sources: { country: "accept_language_region", language: "accept_language" },
};

function wrapper({ children }: { children: ReactNode }) {
  return <MarketProvider>{children}</MarketProvider>;
}

function mockFetchByAcceptLanguage() {
  fetchLocalisationsMock.mockImplementation(async (acceptLanguage: string) => {
    if (acceptLanguage === buildAcceptLanguageForCountry("US")) {
      return { localisations: usLocalisations };
    }
    if (acceptLanguage === buildAcceptLanguageForCountry("CH")) {
      return {
        localisations: {
          ...defaultLocalisations,
          locale_tag: "fr-CH",
          country_alpha2: "CH",
          currency: "CHF",
        },
      };
    }
    return { localisations: defaultLocalisations };
  });
}

describe("MarketProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.stubGlobal("navigator", { languages: ["fr-FR"] });
    fetchLocalisationsMock.mockResolvedValue({ localisations: defaultLocalisations });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("nominal case", () => {
    it("loads localisations on mount and exposes storefront headers", async () => {
      const { result } = renderHook(() => useMarket(), { wrapper });

      await waitFor(() => expect(result.current.status).toBe("ready"));

      expect(fetchLocalisationsMock).toHaveBeenCalled();
      expect(result.current.localisations).toEqual(defaultLocalisations);
      expect(result.current.displayCurrency).toBe("EUR");
      expect(result.current.localeTag).toBe("fr-FR");
      expect(result.current.countryAlpha2).toBe("FR");
      expect(result.current.isAutoMarket).toBe(true);
      expect(result.current.getStorefrontHeaders()).toEqual({
        "Accept-Language": expect.any(String),
      });
    });

    it("bootstraps from a country already stored in localStorage", async () => {
      localStorage.setItem(MARKET_COUNTRY_STORAGE_KEY, "CH");
      mockFetchByAcceptLanguage();

      const { result } = renderHook(() => useMarket(), { wrapper });

      await waitFor(() => expect(result.current.status).toBe("ready"));

      expect(fetchLocalisationsMock).toHaveBeenCalledWith(buildAcceptLanguageForCountry("CH"));
      expect(result.current.isAutoMarket).toBe(false);
      expect(result.current.displayCurrency).toBe("CHF");
      expect(result.current.countryAlpha2).toBe("CH");
    });

    it("updates accept language, derived fields, and reloads when country is set", async () => {
      mockFetchByAcceptLanguage();

      const { result } = renderHook(() => useMarket(), { wrapper });
      await waitFor(() => expect(result.current.status).toBe("ready"));

      act(() => {
        result.current.setCountry("US");
      });

      await waitFor(() => expect(result.current.displayCurrency).toBe("USD"));

      expect(localStorage.getItem(MARKET_COUNTRY_STORAGE_KEY)).toBe("US");
      expect(result.current.isAutoMarket).toBe(false);
      expect(result.current.acceptLanguage).toBe(buildAcceptLanguageForCountry("US"));
      expect(result.current.localeTag).toBe("en-US");
      expect(result.current.countryAlpha2).toBe("US");
      expect(result.current.getStorefrontHeaders()).toEqual({
        "Accept-Language": buildAcceptLanguageForCountry("US"),
      });
      expect(fetchLocalisationsMock).toHaveBeenCalledWith(buildAcceptLanguageForCountry("US"));
    });
  });

  describe("edge cases", () => {
    it("sets error state when fetchLocalisations fails", async () => {
      fetchLocalisationsMock.mockRejectedValue(new Error("network down"));

      const { result } = renderHook(() => useMarket(), { wrapper });

      await waitFor(() => expect(result.current.status).toBe("error"));

      expect(result.current.error).toBe("network down");
      expect(result.current.localisations).toBeNull();
      expect(result.current.displayCurrency).toBe("EUR");
      expect(result.current.localeTag).toBe("fr-FR");
      expect(result.current.countryAlpha2).toBeNull();
    });

    it("returns to auto market when setCountry is called with null", async () => {
      mockFetchByAcceptLanguage();

      const { result } = renderHook(() => useMarket(), { wrapper });
      await waitFor(() => expect(result.current.status).toBe("ready"));

      act(() => {
        result.current.setCountry("US");
      });
      await waitFor(() => expect(result.current.displayCurrency).toBe("USD"));

      act(() => {
        result.current.setCountry(null);
      });

      await waitFor(() => expect(result.current.displayCurrency).toBe("EUR"));

      expect(localStorage.getItem(MARKET_COUNTRY_STORAGE_KEY)).toBeNull();
      expect(result.current.isAutoMarket).toBe(true);
      expect(result.current.acceptLanguage).toBe("fr-FR");
      expect(result.current.countryAlpha2).toBe("FR");
    });

    it("uses the fallback error message when the rejection is not an Error", async () => {
      fetchLocalisationsMock.mockRejectedValue("service unavailable");

      const { result } = renderHook(() => useMarket(), { wrapper });

      await waitFor(() => expect(result.current.status).toBe("error"));

      expect(result.current.error).toBe("Impossible de charger le marché.");
    });
  });
});

describe("useMarket", () => {
  it("throws when used outside MarketProvider", () => {
    expect(() => renderHook(() => useMarket())).toThrow(
      "useMarket must be used within MarketProvider",
    );
  });
});
