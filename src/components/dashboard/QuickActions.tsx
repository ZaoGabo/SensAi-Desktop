// ============================================================
// SensAi Desktop — Accesos rapidos (dashboard)
// ============================================================

import { useState } from "react";
import { Activity, MessageCircle, Shield } from "lucide-react";
import { useSystemStore } from "../../stores/system-store";
import { runScript } from "../../lib/tauri-bridge";
import { ACTION_REGISTRY } from "../../lib/constants";
import { ActionId } from "../../types/actions";

type ActionState = "idle" | "loading" | "success" | "error";

interface QuickActionsProps {
  onNavigateToChat: () => void;
}

export function QuickActions({ onNavigateToChat }: QuickActionsProps) {
  const fetchSystemInfo = useSystemStore((s) => s.fetchSystemInfo);
  const fetchProcesses = useSystemStore((s) => s.fetchProcesses);

  const [diagStatus, setDiagStatus] = useState<ActionState>("idle");
  const [restoreStatus, setRestoreStatus] = useState<ActionState>("idle");

  const handleDiagnostico = async () => {
    setDiagStatus("loading");
    try {
      await Promise.all([fetchSystemInfo(), fetchProcesses()]);
      setDiagStatus("success");
    } catch {
      setDiagStatus("error");
    } finally {
      setTimeout(() => setDiagStatus("idle"), 2500);
    }
  };

  const handleRestorePoint = async () => {
    setRestoreStatus("loading");
    try {
      const def = ACTION_REGISTRY[ActionId.SYSTEM_RESTORE_POINT];
      const result = await runScript(def.script);
      setRestoreStatus(result.success ? "success" : "error");
    } catch {
      setRestoreStatus("error");
    } finally {
      setTimeout(() => setRestoreStatus("idle"), 3000);
    }
  };

  const diagDesc =
    diagStatus === "loading"
      ? "Analizando..."
      : diagStatus === "success"
        ? "Diagnostico actualizado"
        : diagStatus === "error"
          ? "No se pudo completar"
          : "Revisa CPU, GPU, RAM y procesos";

  const restoreDesc =
    restoreStatus === "loading"
      ? "Creando punto de restauracion..."
      : restoreStatus === "success"
        ? "Punto de restauracion creado"
        : restoreStatus === "error"
          ? "No se pudo crear (¿permisos de admin?)"
          : "Protege tu sistema antes de optimizar";

  return (
    <div className="quick-actions-grid">
      <button
        className="quick-action-btn"
        onClick={() => void handleDiagnostico()}
        disabled={diagStatus === "loading"}
      >
        <Activity className="quick-action-icon" />
        <span className="quick-action-label">Diagnostico completo</span>
        <span className="quick-action-desc">{diagDesc}</span>
      </button>

      <button
        className="quick-action-btn"
        onClick={() => void handleRestorePoint()}
        disabled={restoreStatus === "loading"}
      >
        <Shield className="quick-action-icon" />
        <span className="quick-action-label">Crear punto de restauracion</span>
        <span className="quick-action-desc">{restoreDesc}</span>
      </button>

      <button className="quick-action-btn" onClick={onNavigateToChat}>
        <MessageCircle className="quick-action-icon" />
        <span className="quick-action-label">Ir al chat</span>
        <span className="quick-action-desc">Habla con SensAi sobre tu PC</span>
      </button>
    </div>
  );
}
