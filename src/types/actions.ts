// ============================================================
// SensAi Desktop — Action Types
// ============================================================

/** Identificadores unicos para cada accion de optimizacion */
export enum ActionId {
  // --- Energia y rendimiento ---
  POWER_PLAN_ULTIMATE = "power_plan_ultimate",
  DISABLE_CORE_PARKING = "disable_core_parking",
  GPU_MAX_PERFORMANCE = "gpu_max_performance",

  // --- Red ---
  DISABLE_NAGLE = "disable_nagle",
  OPTIMIZE_DNS = "optimize_dns",
  DISABLE_NETWORK_THROTTLE = "disable_network_throttle",

  // --- Visual y latencia ---
  DISABLE_FULLSCREEN_OPT = "disable_fullscreen_opt",
  DISABLE_GAME_BAR = "disable_game_bar",
  DISABLE_GAME_DVR = "disable_game_dvr",
  DISABLE_MOUSE_ACCEL = "disable_mouse_accel",
  DISABLE_ANIMATIONS = "disable_animations",
  DISABLE_TRANSPARENCY = "disable_transparency",

  // --- Servicios y procesos ---
  DISABLE_SYSMAIN = "disable_sysmain",
  DISABLE_SEARCH_INDEXER = "disable_search_indexer",
  DISABLE_TELEMETRY = "disable_telemetry",
  DISABLE_BLOAT_SERVICES = "disable_bloat_services",
  CLEAN_TEMP_FILES = "clean_temp_files",

  // --- Sistema ---
  SYSTEM_RESTORE_POINT = "system_restore_point",
  TIMER_RESOLUTION = "timer_resolution",
}

/** Definicion de una accion disponible */
export interface ActionDefinition {
  id: ActionId;
  nombre: string;
  descripcion: string;
  impacto: "bajo" | "medio" | "alto";
  categoria: "rendimiento" | "red" | "visual" | "servicios" | "sistema";
  reversible: boolean;
  requiereAdmin: boolean;
  script: string;
  rollbackScript?: string;
}

/** Resultado de ejecutar una accion */
export interface ActionResult {
  actionId: ActionId;
  exito: boolean;
  mensaje: string;
  timestamp: string;
  rollbackData?: string;
}

/** Resultado de ejecutar un script PowerShell */
export interface ScriptResult {
  exitCode: number;
  /** Salida estandar, parseada como JSON cuando es posible (si no, string plano) */
  stdout: unknown;
  stderr: string;
  success: boolean;
}
