// ============================================================
// SensAi Desktop — System Types
// Reflejan la forma real de los datos devueltos por los scripts
// PowerShell de diagnostico (scripts/diagnostics/*.ps1)
// ============================================================

/** Informacion del procesador */
export interface CpuInfo {
  nombre: string;
  nucleos: number;
  hilos: number;
  velocidadMHz: number;
  arquitectura: string;
}

/** Informacion de una tarjeta grafica */
export interface GpuInfo {
  nombre: string;
  driver: string;
  fechaDriver: string;
  ramMB: number;
  estado: string;
}

/** Un modulo fisico de memoria RAM */
export interface RamModulo {
  capacidadGB: number;
  velocidad: number;
  tipo: string;
  fabricante: string;
}

/** Informacion agregada de memoria RAM */
export interface RamInfo {
  totalGB: number;
  disponibleGB: number;
  usadoPct: number;
  modulos: RamModulo[];
}

/** Informacion del sistema operativo */
export interface OsInfo {
  nombre: string;
  version: string;
  build: string;
  arquitectura: string;
}

/** Informacion de una unidad de disco logica */
export interface DiscoInfo {
  unidad: string;
  totalGB: number;
  libreGB: number;
  usadoPct: number;
  sistemaArch: string;
}

/** Plan de energia activo */
export interface PlanEnergiaInfo {
  nombre: string;
  guid: string;
}

/** Adaptador de red con IP habilitada */
export interface AdaptadorRed {
  nombre: string;
  driver: string;
  mac: string;
}

/** Informacion general del sistema (hardware + software) */
export interface SystemInfo {
  cpu: CpuInfo;
  gpu: GpuInfo[];
  ram: RamInfo;
  os: OsInfo;
  discos: DiscoInfo[];
  planEnergia: PlanEnergiaInfo;
  redAdaptadores: AdaptadorRed[];
  fechaConsulta: string;
}

/** Informacion de un proceso en ejecucion */
export interface ProcessInfo {
  nombre: string;
  pid: number;
  cpuSeg: number;
  ramMB: number;
  hilos: number;
  handles: number;
}

/** Instantanea de procesos activos, ordenados por CPU y por RAM */
export interface ProcessSnapshot {
  totalProcesos: number;
  usoRamPct: number;
  topPorCPU: ProcessInfo[];
  topPorRAM: ProcessInfo[];
  fechaConsulta: string;
}

/** Entrada del registro de rollback (forma devuelta por el backend Rust) */
export interface RollbackEntry {
  id: string;
  actionId: string;
  actionName: string;
  appliedAt: string;
  previousState: unknown;
  revertScript: string;
}

/** Estado de las optimizaciones aplicadas, derivado del registro de rollback */
export interface OptimizationState {
  id: string;
  nombre: string;
  aplicada: boolean;
  fecha?: string;
}
