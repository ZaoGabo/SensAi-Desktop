// ============================================================
// SensAi Desktop — System Types
// ============================================================

/** Informacion general del sistema */
export interface SystemInfo {
  os: string;
  osVersion: string;
  osBuild: string;
  cpu: string;
  cpuCores: number;
  cpuThreads: number;
  gpu: string;
  gpuDriver: string;
  ramTotal: number;      // en GB
  ramAvailable: number;  // en GB
  hostname: string;
  username: string;
}

/** Informacion de un proceso en ejecucion */
export interface ProcessInfo {
  pid: number;
  nombre: string;
  cpuPercent: number;
  ramMb: number;
  prioridad: string;
}

/** Entrada del registro de rollback */
export interface RollbackEntry {
  id: string;
  actionId: string;
  nombre: string;
  descripcion: string;
  timestamp: string;
  rollbackScript: string;
  datos?: string;
}

/** Estado de las optimizaciones aplicadas */
export interface OptimizationState {
  id: string;
  nombre: string;
  aplicada: boolean;
  fecha?: string;
}
