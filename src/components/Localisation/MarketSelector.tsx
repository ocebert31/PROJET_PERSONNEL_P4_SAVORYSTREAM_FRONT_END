import type { ChangeEvent } from "react";
import { MARKET_COUNTRIES } from "../../config/marketCountries";
import { useMarket } from "../../context/marketContext";

const MARKET_SELECT_OPTIONS = [
  { value: "", label: "Automatique (navigateur)" },
  ...MARKET_COUNTRIES.map((country) => ({
    value: country.alpha2,
    label: `${country.label} (${country.currency})`,
  })),
];

function handleMarketChange(
  setCountry: (alpha2: string | null) => void,
  event: ChangeEvent<HTMLSelectElement>,
) {
  const country = event.target.value;
  setCountry(country.length > 0 ? country : null);
}

function MarketSelector() {
  const { setCountry, isAutoMarket, countryAlpha2 } = useMarket();
  const selectedCountry = isAutoMarket ? "" : countryAlpha2 ?? "";

  return (
    <div className="hidden md:flex">
      <label
        htmlFor="market-country-select"
        className="group relative inline-flex min-h-11 items-center gap-2 rounded-full bg-transparent px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-background focus-within:ring-2 focus-within:ring-primary/40"
      >
        <span aria-hidden className="text-base leading-none">
          🌍
        </span>
        <span className="sr-only">Pays</span>
        <span className="text-sm font-medium text-foreground/90 transition group-focus-within:text-primary">
          Marché
        </span>
        <select
          id="market-country-select"
          className="max-w-[10rem] cursor-pointer appearance-none bg-transparent pr-5 text-sm font-medium text-foreground focus:outline-none"
          value={selectedCountry}
          onChange={(event) => handleMarketChange(setCountry, event)}
          aria-label="Pays"
        >
          {MARKET_SELECT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span aria-hidden className="pointer-events-none absolute right-2.5 text-[11px] text-foreground/70 transition group-focus-within:text-primary">
          ▾
        </span>
      </label>
    </div>
  );
}

export default MarketSelector;
