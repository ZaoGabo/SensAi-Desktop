// ============================================================
// SensAi Desktop — Entrada individual del registro de rollback
// ============================================================

import { History, Trash2 } from "lucide-react";
import type { RollbackEntry } from "../../types/system";
import { Button } from "../ui/Button";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

interface RollbackItemProps {
  entry: RollbackEntry;
  isLoading: boolean;
  onRevert: () => void;
  onRemove: () => void;
}

export function RollbackItem({ entry, isLoading, onRevert, onRemove }: RollbackItemProps) {
  return (
    <div className="rollback-item">
      <div className="rollback-item-icon">
        <History size={18} />
      </div>

      <div className="rollback-item-info">
        <div className="rollback-item-name">{entry.actionName}</div>
        <div className="rollback-item-date">Aplicada el {formatDate(entry.appliedAt)}</div>
      </div>

      <div className="rollback-item-actions flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          disabled={isLoading}
          title="Eliminar del registro sin revertir"
        >
          <Trash2 size={14} />
        </Button>
        <Button variant="secondary" size="sm" onClick={onRevert} disabled={isLoading}>
          {isLoading ? "Revirtiendo..." : "Revertir"}
        </Button>
      </div>
    </div>
  );
}
