// ============================================================
// SensAi Desktop — Store de informacion del sistema
// ============================================================

import { create } from "zustand";
import { getSystemInfo, listProcesses } from "../lib/tauri-bridge";
import type { ProcessSnapshot, SystemInfo } from "../types/system";

interface SystemStoreState {
  systemInfo: SystemInfo | null;
  processSnapshot: ProcessSnapshot | null;
  isLoadingSystemInfo: boolean;
  isLoadingProcesses: boolean;
  error: string | null;

  fetchSystemInfo: () => Promise<void>;
  fetchProcesses: () => Promise<void>;
}

export const useSystemStore = create<SystemStoreState>((set) => ({
  systemInfo: null,
  processSnapshot: null,
  isLoadingSystemInfo: false,
  isLoadingProcesses: false,
  error: null,

  fetchSystemInfo: async () => {
    set({ isLoadingSystemInfo: true, error: null });
    try {
      const systemInfo = await getSystemInfo();
      set({ systemInfo, isLoadingSystemInfo: false });
    } catch (err) {
      set({
        error:
          err instanceof Error
            ? err.message
            : "Error al obtener informacion del sistema.",
        isLoadingSystemInfo: false,
      });
    }
  },

  fetchProcesses: async () => {
    set({ isLoadingProcesses: true, error: null });
    try {
      const processSnapshot = await listProcesses();
      set({ processSnapshot, isLoadingProcesses: false });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : "Error al obtener los procesos.",
        isLoadingProcesses: false,
      });
    }
  },
}));
