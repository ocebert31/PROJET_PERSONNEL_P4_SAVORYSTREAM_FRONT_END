import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MARKET_COUNTRY_STORAGE_KEY } from "../../../../config/marketCountries";
import {
  buildAcceptLanguageForCountry,
  buildAcceptLanguageFromNavigator,
  readStoredMarketCountry,
  resolveAcceptLanguage,
  writeStoredMarketCountry,
} from "../../../../services/locale/localisation/acceptLanguage";

describe("acceptLanguage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe("buildAcceptLanguageFromNavigator", () => {
    it("returns the first supported language tag from navigator languages", () => {
      expect(buildAcceptLanguageFromNavigator(["en-US", "fr"])).toBe("en-US");
      expect(buildAcceptLanguageFromNavigator(["de-DE", "fr-FR"])).toBe("fr-FR");
    });

    it("falls back to fr-FR when no supported language is found", () => {
      expect(buildAcceptLanguageFromNavigator(["de-DE", "es-ES"])).toBe("fr-FR");
      expect(buildAcceptLanguageFromNavigator([])).toBe("fr-FR");
    });
  });

  describe("buildAcceptLanguageForCountry", () => {
    it("maps francophone euro markets to fr-CC tags", () => {
      expect(buildAcceptLanguageForCountry("CH")).toBe("fr-CH");
      expect(buildAcceptLanguageForCountry("DE")).toBe("fr-DE");
    });

    it("maps anglophone markets to en-CC tags", () => {
      expect(buildAcceptLanguageForCountry("US")).toBe("en-US");
      expect(buildAcceptLanguageForCountry("GB")).toBe("en-GB");
    });

    it("falls back to fr-FR for unknown countries", () => {
      expect(buildAcceptLanguageForCountry("ZZ")).toBe("fr-FR");
    });
  });

  describe("localStorage override", () => {
    it("persists and reads a valid country alpha2", () => {
      writeStoredMarketCountry("US");
      expect(localStorage.getItem(MARKET_COUNTRY_STORAGE_KEY)).toBe("US");
      expect(readStoredMarketCountry()).toBe("US");
    });

    it("clears storage when country is null", () => {
      writeStoredMarketCountry("CH");
      writeStoredMarketCountry(null);
      expect(readStoredMarketCountry()).toBeNull();
    });

    it("ignores invalid stored countries", () => {
      localStorage.setItem(MARKET_COUNTRY_STORAGE_KEY, "ZZ");
      expect(readStoredMarketCountry()).toBeNull();
    });
  });

  describe("resolveAcceptLanguage", () => {
    it("prefers stored country override over navigator", () => {
      expect(
        resolveAcceptLanguage({
          storedCountry: "US",
          navigatorLanguages: ["fr-FR"],
        }),
      ).toBe("en-US");
    });

    it("uses navigator when no override is stored", () => {
      expect(
        resolveAcceptLanguage({
          storedCountry: null,
          navigatorLanguages: ["en-GB"],
        }),
      ).toBe("en-GB");
    });
  });
});
