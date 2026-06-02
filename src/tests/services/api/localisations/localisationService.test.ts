import { beforeEach, describe, expect, it, vi } from "vitest";
import * as fetchRequestModule from "../../../../services/api/apiRequest/fetchRequest";
import { fetchLocalisations } from "../../../../services/api/localisations/localisationService";

vi.mock("../../../../services/api/apiRequest/fetchRequest", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../../../services/api/apiRequest/fetchRequest")>();
  return { ...actual, fetchRequest: vi.fn() };
});

const defaultResponse = {
  localisations: {
    language: "en",
    locale_tag: "en-US",
    country_alpha2: "US",
    currency: "USD",
    vat_rate: "0",
    eur_to_currency_rate: "1.08",
    sources: { country: "accept_language_region", language: "accept_language" },
  },
};

describe("localisationService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchRequestModule.fetchRequest).mockResolvedValue(defaultResponse);
  });

  describe("fetchLocalisations", () => {
    describe("nominal case", () => {
      it("calls fetchRequest with localisations endpoint and Accept-Language header", async () => {
        const result = await fetchLocalisations("en-US,fr;q=0.6");

        expect(fetchRequestModule.fetchRequest).toHaveBeenCalledWith("localisations", {
          headers: { "Accept-Language": "en-US,fr;q=0.6" },
        });
        expect(result).toEqual(defaultResponse);
      });
    });

    describe("edge cases", () => {
      it("propagates rejection from fetchRequest", async () => {
        vi.mocked(fetchRequestModule.fetchRequest).mockRejectedValue(new Error("503 unavailable"));

        await expect(fetchLocalisations("fr-FR")).rejects.toThrow("503 unavailable");
      });

      it("forwards an empty Accept-Language value without altering the call shape", async () => {
        await fetchLocalisations("");

        expect(fetchRequestModule.fetchRequest).toHaveBeenCalledWith("localisations", {
          headers: { "Accept-Language": "" },
        });
      });

      it("forwards country override tags such as fr-CH", async () => {
        await fetchLocalisations("fr-CH");

        expect(fetchRequestModule.fetchRequest).toHaveBeenCalledWith("localisations", {
          headers: { "Accept-Language": "fr-CH" },
        });
      });

      it("calls fetchRequest exactly once per invocation", async () => {
        await fetchLocalisations("en-GB");

        expect(fetchRequestModule.fetchRequest).toHaveBeenCalledTimes(1);
      });
    });
  });
});
