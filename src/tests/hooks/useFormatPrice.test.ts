import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { formatCurrency, useFormatPrice } from "../../hooks/useFormatPrice";
import { createMockMarketValue } from "../helpers/mockMarket";

const useMarketMock = vi.fn();

vi.mock("../../context/marketContext", () => ({
  useMarket: () => useMarketMock(),
}));

describe("formatCurrency", () => {
  describe("nominal case", () => {
    it("formats EUR amounts for a French locale tag", () => {
      const formatted = formatCurrency(12.5, "EUR", "fr-FR");
      expect(formatted).toContain("12");
      expect(formatted).toContain("50");
      expect(formatted).toMatch(/€|EUR/);
    });

    it("formats USD amounts for en-US", () => {
      const formatted = formatCurrency(10, "USD", "en-US");
      expect(formatted).toContain("10");
      expect(formatted).toMatch(/\$|USD/);
    });

    it("formats CHF amounts for fr-CH", () => {
      const formatted = formatCurrency(9.99, "CHF", "fr-CH");
      expect(formatted).toContain("9");
      expect(formatted).toMatch(/CHF|Fr\./);
    });
  });

  describe("edge cases", () => {
    it("returns only fixed decimals when currency code is blank", () => {
      expect(formatCurrency(4.2, "   ")).toBe("4.20");
    });

    it("falls back to amount plus code when currency is invalid", () => {
      expect(formatCurrency(7.5, "NOTACURRENCY", "fr-FR")).toBe("7.50 NOTACURRENCY");
    });
  });
});

describe("useFormatPrice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMarketMock.mockReturnValue(createMockMarketValue());
  });

  describe("nominal case", () => {
    it("formats amounts with displayCurrency and localeTag from the market context", () => {
      const { result } = renderHook(() => useFormatPrice());

      const formatted = result.current(12.5);

      expect(formatted).toContain("12");
      expect(formatted).toContain("50");
      expect(formatted).toMatch(/€|EUR/);
    });

    it("formats in USD when the market context uses en-US", () => {
      useMarketMock.mockReturnValue(
        createMockMarketValue({
          displayCurrency: "USD",
          localeTag: "en-US",
        }),
      );

      const { result } = renderHook(() => useFormatPrice());

      expect(result.current(10)).toContain("10");
      expect(result.current(10)).toMatch(/\$|USD/);
    });
  });

  describe("edge cases", () => {
    it("uses the new currency after the market context changes", () => {
      const { result, rerender } = renderHook(() => useFormatPrice());

      expect(result.current(10)).toMatch(/€|EUR/);

      useMarketMock.mockReturnValue(
        createMockMarketValue({
          displayCurrency: "CHF",
          localeTag: "fr-CH",
        }),
      );
      rerender();

      expect(result.current(9.99)).toMatch(/CHF|Fr\./);
    });

    it("matches formatCurrency with explicit market parameters", () => {
      useMarketMock.mockReturnValue(
        createMockMarketValue({
          displayCurrency: "GBP",
          localeTag: "en-GB",
        }),
      );

      const { result } = renderHook(() => useFormatPrice());

      expect(result.current(6)).toBe(formatCurrency(6, "GBP", "en-GB"));
    });
  });
});
