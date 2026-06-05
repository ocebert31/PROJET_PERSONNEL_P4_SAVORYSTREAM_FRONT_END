# Frontend Savorystream — référence alignée codebase

Document prêt à coller/importer dans Notion.  
**Dernière synchro codebase :** mai 2026 · dossier `PROJET_PERSONNEL_P4_SAVORYSTREAM_FRONT_END`

> **Notion MCP** : si tu relies l’intégration Cursor ↔ Notion, une mise à jour automatique sera possible depuis l’IDE. Sinon, copie-colle les sections ci-dessous dans ta page Notion « Front-end ».

---

## 1. Stack & outillage

- **React 19**, **TypeScript**, **Vite**, **Vitest**, **Testing Library**, **React Router**, **Tailwind CSS v4** (`@tailwindcss/vite`)
- Alias d’imports : **`@/`** → `src/`
- Règles projet persistantes : **`.cursor/rules/frontend-project-standards.mdc`** (nommage, A11y, tests, distinction contexte / hooks)

---

## 2. Arborescence `src/` (vue d’ensemble)

| Zone | Rôle |
|------|------|
| `pages/` | Pages routeur : orchestration, peu de JSX répété |
| `components/` | Blocs métier (ex. `Cart/`, `Sauce/Detail/Purchase/`) |
| `common/layout/` | Coquilles réutilisables (`checkoutPageLayout`, `dashboardPageLayout`, `pageShell`, …) |
| `common/section/` | Sections de page (`checkoutTotalSection`, `dashboardEntityListSection`, …) |
| `common/fields/` | Champs réutilisables (`quantityStepper`, `inputField`, …) |
| `common/button/` | `button`, `stepperButton`, `iconButton`, … |
| `common/feedback/` | `asyncStateView`, erreurs inline, … |
| `context/` | Providers globaux + hook associé (**un seul `useXxx`** par fichier) |
| `hooks/` | Compositions (sans dupliquer le hook du contexte) |
| `services/api/` | Appels API / `fetchSessionRequest` session |
| `utils/` | Pures (`errorMessage`, `acceptLanguage`, …) |
| `types/` | `.d.ts` partagés |
| `tests/` | **Miroir** de `src/` (`*.test.ts` / `*.test.tsx`) |

---

## 3. Règle **Context (`src/context`) vs hooks (`src/hooks`)**

1. **`context/*Context.tsx`** : exporte **`XxxProvider`** + **`useXxx()`** (unique point d’entrée pour ce contexte). Exemples : `useAuth`, `useCart`.
2. **Ne pas** ajouter `hooks/useCart.ts` qui recopierait `useCart` depuis le contexte.
3. **`hooks/`** : logique qui **combine** contexte + routeur / formulaires, ex. **`useLogout`** (`useAuth` + `useNavigate`), **`useCartPageMutations`** (`useCart` + `useToast` pour les actions UI du panier).
4. Helpers sans contexte dédié : restent dans `hooks/` avec leurs tests dans `tests/hooks/`.

---

## 4. Panier & tunnel checkout (état actuel)

### Contexte panier

- **`context/cartContext.tsx`** : `CartProvider`, **`useCart`**
  - État : `cart`, `loadStatus`, `loadError`, mutations `refreshCart`, `addItem`, `updateLineQuantity`, `removeLine`, `clearCart`
  - Recharge sur changement « propriétaire » (guest vs `user.id` via `useAuth`)

### Services

- **`services/api/carts/cartService.ts`** : `fetchCart`, `addCartItem`, `updateCartItemQuantity`, `removeCartItem`, `clearCart` (via `fetchSessionRequest`)

### Hook UI mutations panier (`pages/cart`)

- **`hooks/useCartPageMutations.ts`**
  - Verrou ligne : **`busyLineId`** ; vidage : **`clearBusy`**
  - **Succès toast** : **uniquement** pour **« Vider le panier »** (`Panier vidé.`)
  - **Pas** de toast succès pour quantité +/- ni **Retirer** ligne (erreurs → toast + `refreshCart`)

### Page panier & layout checkout

- **`pages/cartPage.tsx`**
  - Premier chargement : `awaitingFirstCart` (`loading && cart === null`) → **`CheckoutPageLayout`** mode **`compactHeader`** + **`AsyncStateView`**
  - Erreur chargement idem avec retry → `refreshCart`
  - Panier prêt : **`CheckoutPageLayout`** (titre **Panier**, sous-titre `cartSummarySubtitle`, bouton **Vider** si non vide)
  - Lignes : **`components/Cart/CartLineRow`** + **`CheckoutTotalSection`** (total formaté)

### Composants / sections utiles

| Fichier | Rôle |
|---------|------|
| `common/layout/checkoutPageLayout.tsx` | Coque tunnel (`CHECKOUT_PAGE_SHELL_CLASS`), titre / sous-titre / actions / `compactHeader` |
| `common/section/checkoutTotalSection.tsx` | Bloc **Total** (+ `detail` optionnel) |
| `components/Cart/CartLineRow.tsx` | Ligne : lien sauce, vignette, **`QuantityStepper`**, Retirer |
| `components/Cart/CartAction.tsx` | Entête : accès panier + badge quantité (`useCart`) |
| `common/fields/quantityStepper.tsx` | Stepper +/- partagé fiche sauce & panier |
| `common/button/stepperButton.tsx` | Boutons ± du stepper |

### Ajout depuis la fiche sauce

- **`components/Sauce/Detail/Purchase/AddToCartButton.tsx`**
  - Appelle **`addItem`** puis **aucun toast de succès** (mise à jour silencieuse via contexte panier ; compteur header)
  - Toast **erreur** conservé si échec API

---

## 5. Affichage des prix

- **`hooks/useFormatPrice.ts`** : `useFormatPrice()` + `formatCurrency` selon le marché (`marketContext`) — utilisé par `CartLineRow`, `CheckoutTotalSection`, `SauceBuySection`, etc.

---

## 6. Tests (repères)

- Fichiers de tests en **mirroir** sous `src/tests/`.
- Couverture marquée sur le périmètre panier / checkout :
  - `tests/pages/cartPage.test.tsx`
  - `tests/context/cartContext.test.tsx`
  - `tests/hooks/useCartPageMutations.test.ts`
  - `tests/services/api/carts/cartService.test.ts`
  - `tests/components/Cart/CartLineRow.test.tsx`, `CartAction.test.tsx`
  - `tests/common/layout/checkoutPageLayout.test.tsx`
  - `tests/common/section/checkoutTotalSection.test.tsx`
  - `tests/common/fields/quantityStepper.test.tsx`
  - `tests/hooks/useFormatPrice.test.ts`
  - `tests/components/Sauce/Detail/Purchase/AddToCartButton.test.tsx`

Noms de scénarios de test en **anglais** (standard projet).

---

## 7. À faire côté Notion

1. Ouvrir ta page wiki **Front-end** (ou équivalent).
2. Remplacer ou ajouter une section **« Référence codebase »** avec le contenu ci-dessus.
3. (Optionnel) Lier cette page au repo GitHub Savorystream.

---

_Fichier généré pour synchro documentation ; source de vérité reste le code dans `PROJET_PERSONNEL_P4_SAVORYSTREAM_FRONT_END`._
