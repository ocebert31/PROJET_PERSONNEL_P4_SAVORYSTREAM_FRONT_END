import { fetchRequest } from "../apiRequest/fetchRequest";
import type { LocalisationsResponse } from "../../../types/localisation";

export async function fetchLocalisations( acceptLanguage: string  ): Promise<LocalisationsResponse> {
  return fetchRequest<LocalisationsResponse>("localisations", {
    headers: { "Accept-Language": acceptLanguage },
  });
}
