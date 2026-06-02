import { formatCurrency } from "../../hooks/useFormatPrice";

/** Prix affiche a partir du premier conditionnement (catalogue, grille produit). */
export function formatFirstSauceConditionnementPrice(
  sauce: { conditionnements?: { prix?: number }[] },
  currency: string = "EUR",
  localeTag: string = "fr-FR",
): string {
  const price = sauce.conditionnements?.[0]?.prix;
  if (price === undefined || price === null) {
    return `N/A ${currency}`;
  }
  return formatCurrency(Number(price), currency, localeTag);
}
