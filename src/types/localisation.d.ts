export interface MarketCountry {
  alpha2: string;
  label: string;
  currency: string;
  localeTagForOverride: string;
}

export interface LocalisationsPayload {
  language: string;
  locale_tag: string;
  country_alpha2: string;
  currency: string;
  vat_rate: string;
  eur_to_currency_rate?: string;
  sources: { country: string; language: string };
}

export interface LocalisationsResponse {
  localisations: LocalisationsPayload;
}
