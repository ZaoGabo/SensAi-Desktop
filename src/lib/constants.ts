// ============================================================
// SensAi Desktop — Constants
// ============================================================

import { ActionId, type ActionDefinition } from "../types/actions";

/** URL base de la API de Gemini */
export const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta";

/** Modelos disponibles */
export const GEMINI_MODELS = {
  flash: "gemini-2.0-flash",
  pro: "gemini-2.5-pro-preview-06-05",
} as const;

export type GeminiModelKey = keyof typeof GEMINI_MODELS;

/** Modelo por defecto */
export const DEFAULT_MODEL: GeminiModelKey = "flash";

/** Maximo de iteraciones de tool-calling por turno */
export const MAX_TOOL_ITERATIONS = 8;

/** Version de la app */
export const APP_VERSION = "0.1.0-alpha";

/** Nombre de la app */
export const APP_NAME = "SensAi Desktop";

/** Registro de acciones con su metadata */
export const ACTION_REGISTRY: Record<ActionId, ActionDefinition> = {
  [ActionId.POWER_PLAN_ULTIMATE]: {
    id: ActionId.POWER_PLAN_ULTIMATE,
    nombre: "Plan de energia: Maximo Rendimiento",
    descripcion:
      "Activa el plan de energia de maximo rendimiento para reducir latencia del CPU.",
    impacto: "alto",
    categoria: "rendimiento",
    reversible: true,
    requiereAdmin: true,
    script: "power/set-high-performance.ps1",
    rollbackScript: "power/revert-power-plan.ps1",
  },
  [ActionId.DISABLE_CORE_PARKING]: {
    id: ActionId.DISABLE_CORE_PARKING,
    nombre: "Desactivar Core Parking",
    descripcion:
      "Evita que Windows ponga nucleos del CPU a dormir, mejorando tiempos de respuesta.",
    impacto: "medio",
    categoria: "rendimiento",
    reversible: true,
    requiereAdmin: true,
    script: "power/disable-core-parking.ps1",
    rollbackScript: "power/revert-core-parking.ps1",
  },
  [ActionId.GPU_MAX_PERFORMANCE]: {
    id: ActionId.GPU_MAX_PERFORMANCE,
    nombre: "GPU: Rendimiento Maximo",
    descripcion:
      "Configura el perfil de energia de la GPU para maximo rendimiento.",
    impacto: "alto",
    categoria: "rendimiento",
    reversible: true,
    requiereAdmin: true,
    script: "power/gpu-max-performance.ps1",
    rollbackScript: "power/revert-gpu-performance.ps1",
  },
  [ActionId.TIMER_RESOLUTION]: {
    id: ActionId.TIMER_RESOLUTION,
    nombre: "Optimizar Resolucion de Timer",
    descripcion:
      "Reduce la resolucion del timer del sistema para menor input lag.",
    impacto: "alto",
    categoria: "rendimiento",
    reversible: true,
    requiereAdmin: true,
    script: "power/timer-resolution.ps1",
    rollbackScript: "power/revert-timer-resolution.ps1",
  },
  [ActionId.DISABLE_NAGLE]: {
    id: ActionId.DISABLE_NAGLE,
    nombre: "Desactivar Algoritmo Nagle",
    descripcion:
      "Reduce latencia de red desactivando el buffering de paquetes TCP.",
    impacto: "medio",
    categoria: "red",
    reversible: true,
    requiereAdmin: true,
    script: "network/optimize-tcp.ps1",
    rollbackScript: "network/revert-tcp.ps1",
  },
  [ActionId.OPTIMIZE_DNS]: {
    id: ActionId.OPTIMIZE_DNS,
    nombre: "Optimizar DNS",
    descripcion:
      "Configura servidores DNS rapidos (Cloudflare/Google) para menor latencia.",
    impacto: "bajo",
    categoria: "red",
    reversible: true,
    requiereAdmin: true,
    script: "network/set-dns-servers.ps1",
    rollbackScript: "network/revert-dns-servers.ps1",
  },
  [ActionId.DISABLE_NETWORK_THROTTLE]: {
    id: ActionId.DISABLE_NETWORK_THROTTLE,
    nombre: "Desactivar Limitador de Red",
    descripcion: "Elimina la limitacion de ancho de banda de Windows.",
    impacto: "medio",
    categoria: "red",
    reversible: true,
    requiereAdmin: true,
    script: "network/disable-network-throttle.ps1",
    rollbackScript: "network/revert-network-throttle.ps1",
  },
  [ActionId.DISABLE_FULLSCREEN_OPT]: {
    id: ActionId.DISABLE_FULLSCREEN_OPT,
    nombre: "Desactivar Optimizacion Pantalla Completa",
    descripcion:
      "Desactiva la optimizacion de pantalla completa que puede causar stuttering.",
    impacto: "alto",
    categoria: "visual",
    reversible: true,
    requiereAdmin: false,
    script: "gaming/disable-fullscreen-opt.ps1",
    rollbackScript: "gaming/revert-fullscreen-opt.ps1",
  },
  [ActionId.DISABLE_GAME_BAR]: {
    id: ActionId.DISABLE_GAME_BAR,
    nombre: "Desactivar Xbox Game Bar",
    descripcion:
      "Desactiva la Game Bar de Xbox para liberar recursos del sistema.",
    impacto: "medio",
    categoria: "visual",
    reversible: true,
    requiereAdmin: true,
    script: "gaming/disable-game-bar.ps1",
    rollbackScript: "gaming/revert-game-bar.ps1",
  },
  [ActionId.DISABLE_GAME_DVR]: {
    id: ActionId.DISABLE_GAME_DVR,
    nombre: "Desactivar Game DVR",
    descripcion: "Desactiva la grabacion en segundo plano de Game DVR.",
    impacto: "alto",
    categoria: "visual",
    reversible: true,
    requiereAdmin: true,
    script: "gaming/disable-game-dvr.ps1",
    rollbackScript: "gaming/revert-game-dvr.ps1",
  },
  [ActionId.DISABLE_MOUSE_ACCEL]: {
    id: ActionId.DISABLE_MOUSE_ACCEL,
    nombre: "Desactivar Aceleracion del Mouse",
    descripcion: "Configura la precision del puntero en 1:1 para mejor aim.",
    impacto: "medio",
    categoria: "visual",
    reversible: true,
    requiereAdmin: true,
    script: "registry/mouse-fix.ps1",
    rollbackScript: "registry/revert-mouse-fix.ps1",
  },
  [ActionId.DISABLE_ANIMATIONS]: {
    id: ActionId.DISABLE_ANIMATIONS,
    nombre: "Desactivar Animaciones de Windows",
    descripcion:
      "Desactiva animaciones y efectos visuales para liberar recursos de CPU/GPU.",
    impacto: "bajo",
    categoria: "visual",
    reversible: true,
    requiereAdmin: false,
    script: "visual/disable-animations.ps1",
    rollbackScript: "visual/revert-animations.ps1",
  },
  [ActionId.DISABLE_TRANSPARENCY]: {
    id: ActionId.DISABLE_TRANSPARENCY,
    nombre: "Desactivar Transparencia",
    descripcion:
      "Desactiva los efectos de transparencia de Windows para reducir carga de la GPU.",
    impacto: "bajo",
    categoria: "visual",
    reversible: true,
    requiereAdmin: false,
    script: "visual/disable-transparency.ps1",
    rollbackScript: "visual/revert-transparency.ps1",
  },
  [ActionId.DISABLE_SYSMAIN]: {
    id: ActionId.DISABLE_SYSMAIN,
    nombre: "Desactivar SysMain (Superfetch)",
    descripcion:
      "Desactiva el servicio SysMain para liberar RAM y reducir uso de disco.",
    impacto: "medio",
    categoria: "servicios",
    reversible: true,
    requiereAdmin: true,
    script: "memory/disable-superfetch.ps1",
    rollbackScript: "memory/revert-superfetch.ps1",
  },
  [ActionId.DISABLE_SEARCH_INDEXER]: {
    id: ActionId.DISABLE_SEARCH_INDEXER,
    nombre: "Desactivar Indexacion de Busqueda",
    descripcion: "Desactiva Windows Search para reducir uso de disco y CPU.",
    impacto: "bajo",
    categoria: "servicios",
    reversible: true,
    requiereAdmin: true,
    script: "services/disable-search-indexer.ps1",
    rollbackScript: "services/revert-search-indexer.ps1",
  },
  [ActionId.DISABLE_TELEMETRY]: {
    id: ActionId.DISABLE_TELEMETRY,
    nombre: "Desactivar Telemetria de Windows",
    descripcion:
      "Reduce la recopilacion de datos de Windows para mejorar privacidad y rendimiento.",
    impacto: "bajo",
    categoria: "servicios",
    reversible: true,
    requiereAdmin: true,
    script: "registry/disable-telemetry.ps1",
    rollbackScript: "registry/revert-telemetry.ps1",
  },
  [ActionId.DISABLE_BLOAT_SERVICES]: {
    id: ActionId.DISABLE_BLOAT_SERVICES,
    nombre: "Desactivar Servicios Innecesarios",
    descripcion:
      "Detiene y deshabilita un conjunto de servicios de Windows no esenciales para gaming.",
    impacto: "alto",
    categoria: "servicios",
    reversible: true,
    requiereAdmin: true,
    script: "services/disable-bloat-services.ps1",
    rollbackScript: "services/revert-bloat-services.ps1",
  },
  [ActionId.CLEAN_TEMP_FILES]: {
    id: ActionId.CLEAN_TEMP_FILES,
    nombre: "Limpiar Archivos Temporales",
    descripcion:
      "Elimina archivos temporales del sistema para liberar espacio.",
    impacto: "bajo",
    categoria: "servicios",
    reversible: false,
    requiereAdmin: false,
    script: "services/clean-temp-files.ps1",
  },
  [ActionId.SYSTEM_RESTORE_POINT]: {
    id: ActionId.SYSTEM_RESTORE_POINT,
    nombre: "Crear Punto de Restauracion",
    descripcion:
      "Crea un punto de restauracion del sistema antes de aplicar cambios.",
    impacto: "bajo",
    categoria: "sistema",
    reversible: false,
    requiereAdmin: true,
    script: "safety/create-restore-point.ps1",
  },
};

/** Categorias de acciones con sus colores */
export const CATEGORY_COLORS: Record<string, string> = {
  rendimiento: "var(--color-accent)",
  red: "var(--color-primary)",
  visual: "var(--color-warning)",
  servicios: "var(--color-info)",
  sistema: "var(--color-text-secondary)",
};
