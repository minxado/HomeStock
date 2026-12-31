import { useCallback, useRef, useState } from "react";

import { useToast } from "@/components/ui/Toast";

import { AppError, type HomeStockRepository } from "../data/repository";
import type { Snapshot } from "../domain/types";
import { useHomeStock } from "./HomeStockProvider";

const messages: Partial<Record<AppError["code"], string>> = {
  "list-in-use": "Esta lista está en uso y no se puede archivar",
  "not-found": "Eso ya no está disponible",
  "already-in-household": "Ya perteneces a un hogar",
};

/** Runs a change once at a time and reports a failure in plain words. Resolves with null when it failed. */
export function useAction() {
  const { run } = useHomeStock();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const working = useRef(false);

  const act = useCallback(
    async (action: (repo: HomeStockRepository) => Promise<Snapshot>) => {
      if (working.current) return null;
      working.current = true;
      setBusy(true);
      try {
        return await run(action);
      } catch (error) {
        const known = error instanceof AppError ? messages[error.code] : undefined;
        toast.show({ message: known ?? "No se pudo guardar. Intenta de nuevo" });
        return null;
      } finally {
        working.current = false;
        setBusy(false);
      }
    },
    [run, toast],
  );
  return { act, busy, toast };
}
