import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MarketSelector from "../../../components/Localisation/MarketSelector";
import { createMockMarketValue } from "../../helpers/mockMarket";

const setCountryMock = vi.fn();
const useMarketMock = vi.fn();

vi.mock("../../../context/marketContext", () => ({
  useMarket: () => useMarketMock(),
}));

describe("MarketSelector", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMarketMock.mockReturnValue(
      createMockMarketValue({
        setCountry: setCountryMock,
        isAutoMarket: true,
      }),
    );
  });

  it("renders a compact market selector with available options", () => {
    render(<MarketSelector />);
    expect(screen.getByText("Marché")).toBeInTheDocument();
    expect(screen.getByLabelText("Pays")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Automatique (navigateur)" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Suisse/i })).toBeInTheDocument();
  });

  it("calls setCountry when user picks a market", async () => {
    const user = userEvent.setup();
    render(<MarketSelector />);

    await user.selectOptions(screen.getByLabelText("Pays"), "CH");

    expect(setCountryMock).toHaveBeenCalledWith("CH");
  });

  it("calls setCountry with null when empty value is selected (auto / navigateur)", async () => {
    const user = userEvent.setup();
    useMarketMock.mockReturnValue(
      createMockMarketValue({
        setCountry: setCountryMock,
        isAutoMarket: false,
        countryAlpha2: "US",
      }),
    );

    render(<MarketSelector />);
    const select = screen.getByLabelText("Pays");
    await user.selectOptions(select, "FR");
    await user.selectOptions(select, "Automatique (navigateur)");

    expect(setCountryMock).toHaveBeenLastCalledWith(null);
  });
});
