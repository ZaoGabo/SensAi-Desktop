// ============================================================
// SensAi Desktop — Hook de informacion del sistema
// ============================================================

import { useEffect } from "react";
import { useSystemStore } from "../stores/system-store";

/**
 * Carga la informacion del sistema (CPU, GPU, RAM, etc.) al montar,
 * si todavia no ha sido cargada. Expone un metodo `refresh` para
 * forzar una nueva consulta.
 */
export function useSystemInfo() {
  const systemInfo = useSystemStore((s) => s.systemInfo);
  const isLoading = useSystemStore((s) => s.isLoadingSystemInfo);
  const error = useSystemStore((s) => s.error);
  const fetchSystemInfo = useSystemStore((s) => s.fetchSystemInfo);

  useEffect(() => {
    if (!systemInfo) {
      void fetchSystemInfo();
    }
    // Solo se ejecuta al montar; refresh() esta disponible para recargas manuales.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { systemInfo, isLoading, error, refresh: fetchSystemInfo };
}
