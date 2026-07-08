// ============================================================
// SensAi Desktop — Tarjeta de accion pendiente de aprobacion
// ============================================================

import { ShieldAlert, Zap } from "lucide-react";
import type { PendingAction } from "../../hooks/useAgent";
import { Button } from "../ui/Button";

interface ActionCardProps {
  action: PendingAction;
  onApprove: () => void;
  onReject: () => void;
}

const IMPACT_LABELS: Record<string, string> = {
  bajo: "Impacto bajo",
  medio: "Impacto medio",
  alto: "Impacto alto",
};

export function ActionCard({ action, onApprove, onReject }: ActionCardProps) {
  return (
    <div className="action-card">
      <div className="action-card-header">
        <div className="action-card-icon">
          <Zap size={18} />
        </div>
        <div className="action-card-title">{action.titulo}</div>
      </div>

      <div className="action-card-body">
        <p className="action-card-description">{action.descripcion}</p>
        <div className="action-card-impact">
          <ShieldAlert size={14} />
          <span>{IMPACT_LABELS[action.impacto] ?? action.impacto}</span>
          {action.requiereAdmin && <span>· Requiere permisos de administrador</span>}
        </div>
      </div>

      <div className="action-card-actions">
        <Button variant="ghost" size="sm" onClick={onReject}>
          Omitir
        </Button>
        <Button variant="primary" size="sm" onClick={onApprove}>
          Aplicar
        </Button>
      </div>
    </div>
  );
}
