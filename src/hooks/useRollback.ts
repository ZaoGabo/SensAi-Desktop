// ============================================================
// SensAi Desktop — Hook de gestion del registro de rollback
// ============================================================

import { useCallback, useEffect, useState } from "react";
import {
  executeRollback,
  getRollbackLog,
  removeRollbackEntry,
} from "../lib/tauri-bridge";
import type { RollbackEntry } from "../types/system";
import type { ScriptResult } from "../types/actions";

export function useRollback() {
  const [entries, setEntries] = useState<RollbackEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const markPending = (id: string, pending: boolean) => {
    setPendingIds((prev) => {
      const next = new Set(prev);
      if (pending) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const log = await getRollbackLog();
      setEntries(log);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Error al cargar el registro de rollback.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const isEntryLoading = useCallback(
    (id: string) => pendingIds.has(id),
    [pendingIds],
  );

  const revert = useCallback(async (entryId: string): Promise<ScriptResult> => {
    markPending(entryId, true);
    setError(null);
    try {
      const result = await executeRollback(entryId);
      if (result.success) {
        setEntries((prev) => prev.filter((e) => e.id !== entryId));
      } else {
        setError(result.stderr || "No se pudo revertir la optimizacion.");
      }
      return result;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Error al revertir la optimizacion.";
      setError(message);
      throw err;
    } finally {
      markPending(entryId, false);
    }
  }, []);

  const remove = useCallback(async (entryId: string): Promise<void> => {
    markPending(entryId, true);
    setError(null);
    try {
      await removeRollbackEntry(entryId);
      setEntries((prev) => prev.filter((e) => e.id !== entryId));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al eliminar la entrada.",
      );
    } finally {
      markPending(entryId, false);
    }
  }, []);

  return { entries, isLoading, error, refresh, revert, remove, isEntryLoading };
}
