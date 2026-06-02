import { describe, it, expect } from "vitest";
import { formatFirstSauceConditionnementPrice } from "../../../usecases/pricing/formatFirstSauceConditionnementPrice";

describe("formatFirstSauceConditionnementPrice", () => {
  it("formats first conditionnement prix with two decimals", () => {
    const label = formatFirstSauceConditionnementPrice({ conditionnements: [{ prix: 3.9 }] });
    expect(label).toMatch(/3[,.]90/);
    expect(label).toMatch(/€|EUR/);
  });

  it("returns N/A when no conditionnement", () => {
    expect(formatFirstSauceConditionnementPrice({ conditionnements: [] })).toBe("N/A EUR");
  });

  it("returns N/A when prix is undefined", () => {
    expect(formatFirstSauceConditionnementPrice({ conditionnements: [{}] })).toBe("N/A EUR");
  });

  it("formats with a custom currency and locale", () => {
    const label = formatFirstSauceConditionnementPrice(
      { conditionnements: [{ prix: 10 }] },
      "USD",
      "en-US",
    );
    expect(label).toContain("10");
    expect(label).toMatch(/\$|USD/);
  });
});
