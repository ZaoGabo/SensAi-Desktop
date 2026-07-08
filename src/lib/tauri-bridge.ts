// ============================================================
// SensAi Desktop — Tauri Bridge
// Wrappers tipados alrededor de invoke() de Tauri
// ============================================================

import { invoke } from "@tauri-apps/api/core";
import type { ScriptResult } from "../types/actions";
import type {
  SystemInfo,
  ProcessSnapshot,
  RollbackEntry,
} from "../types/system";

// --- API Key Management ---

/** Guarda la API key en el almacenamiento seguro del sistema */
export async function saveApiKey(key: string): Promise<void> {
  await invoke("save_api_key", { apiKey: key });
}

/** Obtiene la API key del almacenamiento seguro */
export async function getApiKey(): Promise<string | null> {
  return invoke<string | null>("get_api_key");
}

/** Elimina la API key del almacenamiento seguro */
export async function deleteApiKey(): Promise<void> {
  await invoke("delete_api_key");
}

// --- Script Execution ---

/**
 * Ejecuta un script PowerShell y devuelve el resultado.
 * `scriptPath` es relativo al directorio `scripts/`, ej: "gaming/disable-game-bar.ps1".
 * `args` se reenvia tal cual como argumentos de PowerShell, ej: ["-PreviousState", json].
 */
export async function runScript(
  scriptPath: string,
  args: string[] = [],
): Promise<ScriptResult> {
  return invoke<ScriptResult>("run_script", { scriptPath, args });
}

// --- System Info ---

/** Obtiene informacion del hardware y sistema */
export async function getSystemInfo(): Promise<SystemInfo> {
  return invoke<SystemInfo>("get_system_info");
}

/** Obtiene una instantanea de los procesos en ejecucion (top CPU / top RAM) */
export async function listProcesses(): Promise<ProcessSnapshot> {
  return invoke<ProcessSnapshot>("list_processes");
}

// --- Rollback Log ---

/** Parametros para registrar una nueva entrada de rollback */
export interface AddRollbackEntryParams {
  actionId: string;
  actionName: string;
  previousState: unknown;
  revertScript: string;
}

/** Agrega una entrada al registro de rollback. Devuelve la entrada creada (con su id). */
export async function addRollbackEntry(
  params: AddRollbackEntryParams,
): Promise<RollbackEntry> {
  return invoke<RollbackEntry>("add_rollback_entry", { ...params });
}

/** Obtiene todas las entradas del registro de rollback */
export async function getRollbackLog(): Promise<RollbackEntry[]> {
  return invoke<RollbackEntry[]>("get_rollback_log");
}

/** Elimina una entrada del registro de rollback por su ID */
export async function removeRollbackEntry(entryId: string): Promise<void> {
  await invoke("remove_rollback_entry", { entryId });
}

/** Ejecuta el script de rollback de una entrada especifica y la elimina si tiene exito */
export async function executeRollback(entryId: string): Promise<ScriptResult> {
  return invoke<ScriptResult>("execute_rollback", { entryId });
}
