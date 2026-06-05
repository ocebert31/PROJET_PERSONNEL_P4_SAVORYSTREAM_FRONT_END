import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import type { Conditioning, Sauce, SauceApiSerialized } from "../types/sauce";
import { sauceMapper } from "../mappers/sauce.mapper";
import { fetchSauce } from "../services/api/sauces/sauceService";
import { ApiError } from "../services/api/apiRequest/apiError";
import { toErrorMessage } from "../errors/toErrorMessage";
import { useMarket } from "../context/marketContext";

export function isBlankSauceId(id: string | undefined): boolean {
  return !id?.trim();
}

/** Returns the packaging id with the lowest display price, or null when the list is empty. */
export function defaultConditioningId(conditionnements: Conditioning[]): string | null {
  if (conditionnements.length === 0) return null;
  const cheapest = conditionnements.reduce((min, cond) => (cond.prix < min.prix ? cond : min));
  return cheapest.id;
}

export function useSauceDetailQuery(id: string | undefined) {
  const { acceptLanguage, getStorefrontHeaders } = useMarket();
  const [sauce, setSauce] = useState<Sauce | undefined>(undefined);
  const [apiSauce, setApiSauce] = useState<SauceApiSerialized | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(() => !isBlankSauceId(id));
  const [error, setError] = useState<string | undefined>(undefined);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const loadedSauceIdRef = useRef<string | null>(null);

  useEffect(() => {
    const sauceId = id?.trim() ?? "";
    if (!sauceId) {
      loadedSauceIdRef.current = null;
      setSauce(undefined);
      setApiSauce(undefined);
      setError(undefined);
      setIsLoading(false);
      return;
    }

    if (loadedSauceIdRef.current !== sauceId) {
      setSauce(undefined);
      setApiSauce(undefined);
      loadedSauceIdRef.current = sauceId;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(undefined);

    const load = async () => {
      try {
        const { sauce: rawSauce } = await fetchSauce(sauceId, getStorefrontHeaders());
        if (cancelled) return;
        setSauce(sauceMapper(rawSauce));
        setApiSauce(rawSauce);
        setError(undefined);
      } catch (e) {
        if (cancelled) return;
        setSauce(undefined);
        setApiSauce(undefined);
        if (e instanceof ApiError && e.status === 404) {
          setError(undefined);
        } else {
          setError(toErrorMessage(e, "Impossible de charger la sauce."));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [id, loadAttempt, acceptLanguage, getStorefrontHeaders]);

  const retry = useCallback(() => {
    if (!isBlankSauceId(id)) {
      setLoadAttempt((n) => n + 1);
    }
  }, [id]);

  return { sauce, apiSauce, isLoading, error, retry };
}

export function useSaucePurchaseSelection(sauce: Sauce | undefined) {
  const defaultCondId = useMemo(
    () => (sauce ? defaultConditioningId(sauce.conditionnements) : null),
    [sauce]
  );

  const [selectedCond, setSelectedCond] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const previousSelectedCondRef = useRef<string | null>(null);

  useEffect(() => {
    if (!sauce) {
      setSelectedCond(null);
      return;
    }

    setSelectedCond((prev) => {
      if (prev && sauce.conditionnements.some((c) => c.id === prev)) {
        return prev;
      }
      return defaultCondId;
    });
  }, [defaultCondId, sauce]);

  useEffect(() => {
    if (selectedCond === previousSelectedCondRef.current) return;
    previousSelectedCondRef.current = selectedCond;
    if (selectedCond !== null) {
      setQuantity(1);
    }
  }, [selectedCond]);

  const selected = useMemo(
    () => sauce?.conditionnements.find((c) => c.id === selectedCond),
    [sauce, selectedCond]
  );

  return { selected, selectedCond, setSelectedCond, quantity, setQuantity };
}

export function useSauceDetail(id: string | undefined) {
  const { sauce, isLoading, error, retry } = useSauceDetailQuery(id);
  const purchase = useSaucePurchaseSelection(sauce);
  return { sauce, isLoading, error, retry, ...purchase };
}
