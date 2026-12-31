import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { repository } from "../data";
import type { HomeStockRepository } from "../data/repository";
import { emptySnapshot, type Snapshot } from "../domain/types";

type Store = Snapshot & {
  ready: boolean;
  isSample: boolean;
  /** Runs a repository call and shows the state it returns. Rejections reach the caller. */
  run: (action: (repo: HomeStockRepository) => Promise<Snapshot>) => Promise<Snapshot>;
};

const Context = createContext<Store | null>(null);

export function HomeStockProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot>(emptySnapshot);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    repository.load().then((loaded) => {
      setSnapshot(loaded);
      setReady(true);
    });
  }, []);

  const run = useCallback<Store["run"]>(async (action) => {
    const next = await action(repository);
    setSnapshot(next);
    return next;
  }, []);

  const store = useMemo(() => ({ ...snapshot, ready, isSample: repository.isSample, run }), [snapshot, ready, run]);
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useHomeStock() {
  const store = useContext(Context);
  if (!store) throw new Error("useHomeStock needs HomeStockProvider");
  return store;
}

/** Products and lists people can see: archived ones never reach a screen from here. */
export function useActive() {
  const { products, lists } = useHomeStock();
  return useMemo(
    () => ({
      products: products.filter((product) => !product.archived).sort((a, b) => a.name.localeCompare(b.name, "es")),
      lists: lists.filter((list) => !list.archived),
    }),
    [products, lists],
  );
}
