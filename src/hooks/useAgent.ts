// ============================================================
// SensAi Desktop — Hook orquestador del chat con el agente
// ============================================================

import { useCallback, useRef, useState } from "react";
import { chatWithAgent, AGENT_SYSTEM_PROMPT } from "../lib/gemini";
import {
  addRollbackEntry,
  executeRollback,
  getApiKey,
  getRollbackLog,
  getSystemInfo,
  listProcesses,
  runScript,
} from "../lib/tauri-bridge";
import { ACTION_REGISTRY, GEMINI_MODELS } from "../lib/constants";
import { useAgentStore } from "../stores/agent-store";
import { useSettingsStore } from "../stores/settings-store";
import { ActionId, type ActionDefinition } from "../types/actions";
import type { ChatMessage, FunctionCall, Message } from "../types/agent";

/** Accion pendiente de aprobacion del usuario, mostrada como ActionCard en el chat */
export interface PendingAction {
  id: string;
  kind: "aplicar_optimizacion" | "revertir_optimizacion";
  actionId?: ActionId;
  entryId?: string;
  titulo: string;
  descripcion: string;
  impacto: string;
  requiereAdmin: boolean;
}

function generateId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Extrae de forma segura el campo `previousState` del stdout de un script */
function extractPreviousState(stdout: unknown): unknown {
  if (stdout && typeof stdout === "object" && "previousState" in stdout) {
    return (stdout as { previousState: unknown }).previousState;
  }
  return null;
}

export function useAgent() {
  const messages = useAgentStore((s) => s.messages);
  const isThinking = useAgentStore((s) => s.isThinking);
  const error = useAgentStore((s) => s.error);
  const history = useAgentStore((s) => s.history);
  const addMessage = useAgentStore((s) => s.addMessage);
  const setHistory = useAgentStore((s) => s.setHistory);
  const setThinking = useAgentStore((s) => s.setThinking);
  const setError = useAgentStore((s) => s.setError);
  const clear = useAgentStore((s) => s.clear);

  const modelKey = useSettingsStore((s) => s.model);

  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const approvalResolverRef = useRef<((approved: boolean) => void) | null>(null);

  /** Muestra un ActionCard y espera a que el usuario apruebe o rechace */
  const waitForApproval = useCallback((action: PendingAction): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      setPendingAction(action);
      approvalResolverRef.current = resolve;
    });
  }, []);

  const approveAction = useCallback(() => {
    approvalResolverRef.current?.(true);
    approvalResolverRef.current = null;
    setPendingAction(null);
  }, []);

  const rejectAction = useCallback(() => {
    approvalResolverRef.current?.(false);
    approvalResolverRef.current = null;
    setPendingAction(null);
  }, []);

  /** Ejecuta la optimizacion aprobada y registra su rollback si aplica */
  const runApprovedOptimization = useCallback(
    async (def: ActionDefinition): Promise<Record<string, unknown>> => {
      const result = await runScript(def.script);

      if (result.success && def.reversible && def.rollbackScript) {
        try {
          await addRollbackEntry({
            actionId: def.id,
            actionName: def.nombre,
            previousState: extractPreviousState(result.stdout),
            revertScript: def.rollbackScript,
          });
        } catch (err) {
          // La optimizacion se aplico, pero no se pudo registrar el rollback.
          // No se interrumpe el flujo: se informa igualmente al modelo.
          return {
            success: result.success,
            exitCode: result.exitCode,
            stdout: result.stdout,
            stderr: result.stderr,
            rollbackWarning:
              err instanceof Error
                ? `No se pudo registrar el rollback: ${err.message}`
                : "No se pudo registrar el rollback.",
          };
        }
      }

      return {
        success: result.success,
        exitCode: result.exitCode,
        stdout: result.stdout,
        stderr: result.stderr,
      };
    },
    [],
  );

  /** Resuelve una tool call solicitada por el modelo, ejecutando la accion real */
  const resolveFunctionCall = useCallback(
    async (call: FunctionCall): Promise<Record<string, unknown>> => {
      switch (call.name) {
        case "diagnosticar_sistema": {
          try {
            const systemInfo = await getSystemInfo();
            return { success: true, systemInfo };
          } catch (err) {
            return {
              success: false,
              error: err instanceof Error ? err.message : String(err),
            };
          }
        }

        case "listar_procesos": {
          try {
            const snapshot = await listProcesses();
            const ordenarPor = call.args.ordenar_por === "ram" ? "ram" : "cpu";
            const limite =
              typeof call.args.limite === "number" ? call.args.limite : 15;
            const lista =
              ordenarPor === "ram" ? snapshot.topPorRAM : snapshot.topPorCPU;
            return {
              success: true,
              totalProcesos: snapshot.totalProcesos,
              usoRamPct: snapshot.usoRamPct,
              procesos: lista.slice(0, limite),
            };
          } catch (err) {
            return {
              success: false,
              error: err instanceof Error ? err.message : String(err),
            };
          }
        }

        case "ver_estado_optimizaciones": {
          try {
            const log = await getRollbackLog();
            const aplicadas = new Map(log.map((e) => [e.actionId, e]));
            const estado = Object.values(ACTION_REGISTRY).map((def) => {
              const entry = aplicadas.get(def.id);
              return {
                id: def.id,
                nombre: def.nombre,
                aplicada: Boolean(entry),
                fecha: entry?.appliedAt ?? null,
              };
            });
            return { success: true, optimizaciones: estado };
          } catch (err) {
            return {
              success: false,
              error: err instanceof Error ? err.message : String(err),
            };
          }
        }

        case "aplicar_optimizacion": {
          const actionId = call.args.action_id as ActionId | undefined;
          const def = actionId ? ACTION_REGISTRY[actionId] : undefined;

          if (!def) {
            return {
              success: false,
              error: `Identificador de accion desconocido: ${String(actionId)}`,
            };
          }

          const approved = await waitForApproval({
            id: generateId(),
            kind: "aplicar_optimizacion",
            actionId: def.id,
            titulo: def.nombre,
            descripcion: def.descripcion,
            impacto: def.impacto,
            requiereAdmin: def.requiereAdmin,
          });

          if (!approved) {
            return {
              success: false,
              cancelled: true,
              message: "El usuario rechazo aplicar esta optimizacion.",
            };
          }

          try {
            return await runApprovedOptimization(def);
          } catch (err) {
            return {
              success: false,
              error: err instanceof Error ? err.message : String(err),
            };
          }
        }

        case "revertir_optimizacion": {
          const entryId = call.args.entry_id as string | undefined;

          if (!entryId) {
            return { success: false, error: "Falta el identificador de la entrada a revertir." };
          }

          let entryName = entryId;
          try {
            const log = await getRollbackLog();
            const entry = log.find((e) => e.id === entryId);
            if (entry) entryName = entry.actionName;
          } catch {
            // Si no se puede leer el log, se continua con el id crudo como nombre.
          }

          const approved = await waitForApproval({
            id: generateId(),
            kind: "revertir_optimizacion",
            entryId,
            titulo: `Revertir: ${entryName}`,
            descripcion:
              "Se restaurara la configuracion previa del sistema para esta optimizacion.",
            impacto: "bajo",
            requiereAdmin: true,
          });

          if (!approved) {
            return {
              success: false,
              cancelled: true,
              message: "El usuario rechazo revertir esta optimizacion.",
            };
          }

          try {
            const result = await executeRollback(entryId);
            return {
              success: result.success,
              exitCode: result.exitCode,
              stdout: result.stdout,
              stderr: result.stderr,
            };
          } catch (err) {
            return {
              success: false,
              error: err instanceof Error ? err.message : String(err),
            };
          }
        }

        default:
          return { success: false, error: `Herramienta desconocida: ${call.name}` };
      }
    },
    [runApprovedOptimization, waitForApproval],
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isThinking) return;

      setError(null);

      const userMessage: ChatMessage = {
        id: generateId(),
        role: "user",
        content: trimmed,
        timestamp: Date.now(),
      };
      addMessage(userMessage);

      const apiKey = await getApiKey();
      if (!apiKey) {
        setError(
          "No hay una API key de Gemini configurada. Ve a Configuracion para agregar una.",
        );
        return;
      }

      const newHistory: Message[] = [
        ...history,
        { role: "user", parts: [{ text: trimmed }] },
      ];
      setHistory(newHistory);
      setThinking(true);

      try {
        const result = await chatWithAgent({
          apiKey,
          model: GEMINI_MODELS[modelKey],
          history: newHistory,
          systemPrompt: AGENT_SYSTEM_PROMPT,
          onFunctionCall: resolveFunctionCall,
        });

        setHistory(result.history);

        const agentMessage: ChatMessage = {
          id: generateId(),
          role: "agent",
          content: result.text || "No obtuve una respuesta de texto para mostrar.",
          timestamp: Date.now(),
        };
        addMessage(agentMessage);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Error al comunicarse con el agente.",
        );
      } finally {
        setThinking(false);
      }
    },
    [
      addMessage,
      history,
      isThinking,
      modelKey,
      resolveFunctionCall,
      setError,
      setHistory,
      setThinking,
    ],
  );

  return {
    messages,
    isThinking,
    pendingAction,
    sendMessage,
    approveAction,
    rejectAction,
    error,
    clear,
  };
}
