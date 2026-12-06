import type { Page } from "@/features/shared/types/types";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

export function useInfiniteList<T>(
  fetchPage: (offset: number) => Promise<Page<T>>,
) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const generation = useRef(0);
  const busy = useRef(false);
  const loaded = useRef(0);
  const done = useRef(false);

  // Trae páginas desde `offset` hasta cubrir `upTo` elementos (mínimo una).
  // `silent`: sin indicador de carga, la lista actual sigue visible.
  const load = useCallback(
    async (offset: number, upTo = 0, silent = false) => {
      const mine = generation.current;
      busy.current = true;
      if (!silent) setLoading(true);
      try {
        const fresh: T[] = [];
        let last = false;
        do {
          const page = await fetchPage(offset + fresh.length);
          fresh.push(...page.items);
          last = page.items.length < page.limit;
        } while (!last && offset + fresh.length < upTo);
        if (mine !== generation.current) return;
        loaded.current = offset + fresh.length;
        done.current = last;
        setItems((prev) => (offset === 0 ? fresh : [...prev, ...fresh]));
        setError(null);
      } catch (e) {
        if (mine === generation.current) setError(e);
      } finally {
        if (mine === generation.current) {
          busy.current = false;
          setLoading(false);
        }
      }
    },
    [fetchPage],
  );

  useEffect(() => {
    const mine = ++generation.current;
    setItems([]);
    setError(null);
    setLoading(true);
    busy.current = true;
    // Un cuadro después, para que la pantalla se dibuje antes de consultar.
    const frame = requestAnimationFrame(() => {
      if (mine === generation.current) void load(0);
    });
    return () => cancelAnimationFrame(frame);
  }, [load]);
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  // Recarga lo que ya estaba cargado, para no perder la posición del scroll.
  const reload = useCallback(() => {
    generation.current++;
    void loadRef.current(0, loaded.current, true);
  }, []);

  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      const frame = requestAnimationFrame(reload);
      return () => cancelAnimationFrame(frame);
    }, [reload]),
  );

  const loadMore = useCallback(() => {
    if (busy.current || error || done.current) return;
    void load(loaded.current);
  }, [load, error]);

  return { items, loading, error, loadMore, reload };
}

const ALL_PAGES_SIZE = 100;

/** Pide página tras página hasta traer todos los elementos. */
export async function loadAllPages<T>(
  fetchPage: (offset: number, limit: number) => Promise<Page<T>>,
): Promise<T[]> {
  const items: T[] = [];
  for (;;) {
    const page = await fetchPage(items.length, ALL_PAGES_SIZE);
    items.push(...page.items);
    if (page.items.length < ALL_PAGES_SIZE) return items;
  }
}
