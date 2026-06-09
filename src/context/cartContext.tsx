import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartPayload } from "../types/cart";
import {
  addCartItem,
  clearCart as clearCartRequest,
  fetchCart,
  removeCartItem,
  updateCartItemQuantity,
} from "../services/api/carts/cartService";
import { useAuth } from "./authContext";
import { useMarket } from "./marketContext";
import { toErrorMessage } from "../errors/toErrorMessage";

type CartLoadStatus = "idle" | "loading" | "error" | "ready";

type CartContextValue = {
  cart: CartPayload | null;
  loadStatus: CartLoadStatus;
  loadError: string | null;
  refreshCart: () => Promise<void>;
  addItem: (sauceId: string, conditioningId: string, quantity: number) => Promise<void>;
  updateLineQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeLine: (lineId: string) => Promise<void>;
  clearCart: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { acceptLanguage, getStorefrontHeaders } = useMarket();
  const cartOwnerKey = user?.id ?? "guest";

  const [cart, setCart] = useState<CartPayload | null>(null);
  const [loadStatus, setLoadStatus] = useState<CartLoadStatus>("idle");
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshCart = useCallback(async (isActive: () => boolean = () => true) => {
    setLoadStatus("loading");
    setLoadError(null);
    try {
      const { cart: next } = await fetchCart(getStorefrontHeaders());
      if (!isActive()) return;
      setCart(next);
      setLoadStatus("ready");
    } catch (e) {
      if (!isActive()) return;
      setCart(null);
      setLoadStatus("error");
      setLoadError(toErrorMessage(e, "Impossible de charger le panier."));
    }
  }, [getStorefrontHeaders]);

  useEffect(() => {
    let cancelled = false;
    setCart(null);
    void refreshCart(() => !cancelled);
    return () => {
      cancelled = true;
    };
  }, [cartOwnerKey, acceptLanguage, refreshCart]);

  const addItem = useCallback(
    async (sauceId: string, conditioningId: string, quantity: number) => {
      const { cart: next } = await addCartItem(
        sauceId,
        conditioningId,
        quantity,
        getStorefrontHeaders(),
      );
      setCart(next);
    },
    [getStorefrontHeaders],
  );

  const updateLineQuantity = useCallback(
    async (lineId: string, quantity: number) => {
      const { cart: next } = await updateCartItemQuantity(
        lineId,
        quantity,
        getStorefrontHeaders(),
      );
      setCart(next);
    },
    [getStorefrontHeaders],
  );

  const removeLine = useCallback(
    async (lineId: string) => {
      const { cart: next } = await removeCartItem(lineId, getStorefrontHeaders());
      setCart(next);
    },
    [getStorefrontHeaders],
  );

  const clearCart = useCallback(async () => {
    const { cart: next } = await clearCartRequest(getStorefrontHeaders());
    setCart(next);
  }, [getStorefrontHeaders]);

  const value = useMemo(
    () => ({
      cart,
      loadStatus,
      loadError,
      refreshCart,
      addItem,
      updateLineQuantity,
      removeLine,
      clearCart,
    }),
    [cart, loadStatus, loadError, refreshCart, addItem, updateLineQuantity, removeLine, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart doit être utilisé dans un CartProvider.");
  }
  return ctx;
}
