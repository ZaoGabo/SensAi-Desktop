// ============================================================
// SensAi Desktop — Tool Definitions for Gemini API
// Declaraciones de funciones que el agente puede invocar
// ============================================================

import { ActionId } from '../types/actions';

/**
 * Array de declaraciones de herramientas para el agente.
 * Se envian como `tools[].functionDeclarations` a la API de Gemini.
 */
export const toolDeclarations = [
  {
    name: 'diagnosticar_sistema',
    description:
      'Ejecuta un diagnostico completo del sistema: CPU, GPU, RAM, servicios activos, ' +
      'configuraciones de energia y red. Devuelve un reporte con recomendaciones.',
    parameters: {
      type: 'OBJECT',
      properties: {
        areas: {
          type: 'ARRAY',
          items: { type: 'STRING' },
          description:
            'Areas especificas a diagnosticar. Opciones: cpu, gpu, ram, red, servicios, energia, todo. ' +
            'Si no se especifica, se diagnostica todo.',
        },
      },
    },
  },
  {
    name: 'aplicar_optimizacion',
    description:
      'Aplica una optimizacion especifica al sistema. Requiere aprobacion del usuario ' +
      'antes de ejecutarse. Crea automaticamente una entrada de rollback si es reversible.',
    parameters: {
      type: 'OBJECT',
      properties: {
        action_id: {
          type: 'STRING',
          description: 'Identificador de la optimizacion a aplicar.',
          enum: Object.values(ActionId),
        },
        forzar: {
          type: 'BOOLEAN',
          description: 'Si es true, aplica sin crear punto de restauracion previo. Por defecto false.',
        },
      },
      required: ['action_id'],
    },
  },
  {
    name: 'revertir_optimizacion',
    description:
      'Revierte una optimizacion previamente aplicada usando su script de rollback. ' +
      'Restaura la configuracion original del sistema.',
    parameters: {
      type: 'OBJECT',
      properties: {
        entry_id: {
          type: 'STRING',
          description: 'ID de la entrada de rollback a revertir.',
        },
      },
      required: ['entry_id'],
    },
  },
  {
    name: 'ver_estado_optimizaciones',
    description:
      'Muestra el estado actual de todas las optimizaciones: cuales estan aplicadas, ' +
      'cuales no, y la fecha de aplicacion.',
    parameters: {
      type: 'OBJECT',
      properties: {},
    },
  },
  {
    name: 'listar_procesos',
    description:
      'Lista los procesos activos del sistema ordenados por uso de CPU o RAM. ' +
      'Util para identificar procesos que consumen muchos recursos.',
    parameters: {
      type: 'OBJECT',
      properties: {
        ordenar_por: {
          type: 'STRING',
          description: 'Criterio de ordenamiento: cpu o ram.',
          enum: ['cpu', 'ram'],
        },
        limite: {
          type: 'NUMBER',
          description: 'Numero maximo de procesos a devolver. Por defecto 15.',
        },
      },
    },
  },
] as const;

/** Tipo de nombre de herramienta disponible */
export type ToolName = (typeof toolDeclarations)[number]['name'];
