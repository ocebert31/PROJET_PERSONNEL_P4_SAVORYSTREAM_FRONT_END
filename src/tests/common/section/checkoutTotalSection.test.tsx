import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import CheckoutTotalSection from "../../../common/section/checkoutTotalSection";
import { createMockMarketValue } from "../../helpers/mockMarket";

vi.mock("../../../context/marketContext", () => ({
  useMarket: vi.fn(),
}));

import { useMarket } from "../../../context/marketContext";

const useMarketMock = vi.mocked(useMarket);

describe("CheckoutTotalSection", () => {
  beforeEach(() => {
    useMarketMock.mockReturnValue(createMockMarketValue());
  });

  describe("nominal case", () => {
    it("renders default label and formatted amount", () => {
      render(<CheckoutTotalSection amount={42.5} />);

      expect(screen.getByText("Total")).toBeInTheDocument();
      expect(screen.getByText(/42[,.]50/)).toBeInTheDocument();
    });

    it("renders a custom label", () => {
      render(<CheckoutTotalSection amount={10} label="À payer" />);

      expect(screen.getByText("À payer")).toBeInTheDocument();
      expect(screen.getByText(/10[,.]00/)).toBeInTheDocument();
    });

    it("renders optional detail below the amount", () => {
      render(<CheckoutTotalSection amount={1} detail={<span>Frais de port inclus</span>} />);

      expect(screen.getByText("Frais de port inclus")).toBeInTheDocument();
    });
  });
});
