// ============================================================
// SensAi Desktop — Tauri Bridge
// Wrappers tipados alrededor de invoke() de Tauri
// ============================================================

import { invoke } from '@tauri-apps/api/core';
import type { ScriptResult } from '../types/actions';
import type { SystemInfo, ProcessInfo, RollbackEntry } from '../types/system';

// --- API Key Management ---

/** Guarda la API key en el almacenamiento seguro del sistema */
export async function saveApiKey(key: string): Promise<void> {
  await invoke('save_api_key', { key });
}

/** Obtiene la API key del almacenamiento seguro */
export async function getApiKey(): Promise<string | null> {
  return invoke<string | null>('get_api_key');
}

/** Elimina la API key del almacenamiento seguro */
export async function deleteApiKey(): Promise<void> {
  await invoke('delete_api_key');
}

// --- Script Execution ---

/** Ejecuta un script PowerShell y devuelve el resultado */
export async function runScript(scriptName: string, args?: Record<string, string>): Promise<ScriptResult> {
  return invoke<ScriptResult>('run_script', { scriptName, args: args ?? {} });
}

// --- System Info ---

/** Obtiene informacion del hardware y sistema */
export async function getSystemInfo(): Promise<SystemInfo> {
  return invoke<SystemInfo>('get_system_info');
}

/** Obtiene la lista de procesos en ejecucion */
export async function listProcesses(): Promise<ProcessInfo[]> {
  return invoke<ProcessInfo[]>('list_processes');
}

// --- Rollback Log ---

/** Agrega una entrada al registro de rollback */
export async function addRollbackEntry(entry: Omit<RollbackEntry, 'id'>): Promise<string> {
  return invoke<string>('add_rollback_entry', { entry });
}

/** Obtiene todas las entradas del registro de rollback */
export async function getRollbackLog(): Promise<RollbackEntry[]> {
  return invoke<RollbackEntry[]>('get_rollback_log');
}

/** Elimina una entrada del registro de rollback por su ID */
export async function removeRollbackEntry(entryId: string): Promise<void> {
  await invoke('remove_rollback_entry', { entryId });
}

/** Ejecuta el script de rollback de una entrada especifica */
export async function executeRollback(entryId: string): Promise<ScriptResult> {
  return invoke<ScriptResult>('execute_rollback', { entryId });
}
