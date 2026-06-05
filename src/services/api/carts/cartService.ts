import { fetchSessionRequest } from "../users/authentication";
import type { CartMutationResponse, CartShowResponse } from "../../../types/cart";

export async function fetchCart(headers: Record<string, string> = {}): Promise<CartShowResponse> {
  return fetchSessionRequest<CartShowResponse>("carts", { method: "GET", headers });
}

export async function addCartItem( sauceId: string, conditioningId: string, quantity: number, headers: Record<string, string> = {} ): Promise<CartMutationResponse> {
  return fetchSessionRequest<CartMutationResponse>("carts/items", {
    method: "POST",
    body: { sauce_id: sauceId, conditioning_id: conditioningId, quantity },
    headers,
  });
}

export async function updateCartItemQuantity(
  lineId: string,
  quantity: number,
  headers: Record<string, string> = {},
): Promise<CartMutationResponse> {
  const encodedId = encodeURIComponent(lineId);
  return fetchSessionRequest<CartMutationResponse>(`carts/items/${encodedId}`, {
    method: "PATCH",
    body: { quantity },
    headers,
  });
}

export async function removeCartItem( lineId: string, headers: Record<string, string> = {} ): Promise<CartMutationResponse> {
  const encodedId = encodeURIComponent(lineId);
  return fetchSessionRequest<CartMutationResponse>(`carts/items/${encodedId}`, {
    method: "DELETE",
    headers,
  });
}

export async function clearCart(headers: Record<string, string> = {}): Promise<CartMutationResponse> {
  return fetchSessionRequest<CartMutationResponse>("carts", {
    method: "DELETE",
    headers,
  });
}
