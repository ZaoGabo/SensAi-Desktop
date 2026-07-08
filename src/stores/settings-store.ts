// ============================================================
// SensAi Desktop — Store de preferencias
// La API key NUNCA se guarda aqui: vive unicamente en el keychain
// del sistema operativo, accesible via tauri-bridge (saveApiKey/getApiKey).
// ============================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_MODEL, type GeminiModelKey } from "../lib/constants";

interface SettingsStoreState {
  /** Si ya existe una API key guardada en el keychain (no la key en si) */
  hasApiKey: boolean;
  /** Modelo de Gemini preferido por el usuario */
  model: GeminiModelKey;

  setHasApiKey: (value: boolean) => void;
  setModel: (model: GeminiModelKey) => void;
}

export const useSettingsStore = create<SettingsStoreState>()(
  persist(
    (set) => ({
      hasApiKey: false,
      model: DEFAULT_MODEL,

      setHasApiKey: (value) => set({ hasApiKey: value }),
      setModel: (model) => set({ model }),
    }),
    {
      name: "sensai-settings",
      // Solo se persiste la preferencia de modelo; la API key jamas se guarda aqui.
      partialize: (state) => ({ model: state.model }),
    },
  ),
);
