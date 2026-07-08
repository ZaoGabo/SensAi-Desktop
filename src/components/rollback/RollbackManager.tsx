// ============================================================
// SensAi Desktop — Gestor del registro de rollback
// ============================================================

import { History } from "lucide-react";
import { useRollback } from "../../hooks/useRollback";
import { RollbackItem } from "./RollbackItem";

export function RollbackManager() {
  const { entries, isLoading, error, isEntryLoading, revert, remove } = useRollback();

  if (isLoading && entries.length === 0) {
    return <p className="text-muted">Cargando registro de rollback...</p>;
  }

  if (entries.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <History size={64} />
        </div>
        <h3 className="empty-state-title">No hay optimizaciones aplicadas</h3>
        <p className="empty-state-desc">
          Cuando SensAi aplique una optimizacion reversible, aparecera aqui para que puedas
          deshacerla en cualquier momento.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <p className="text-danger">{error}</p>}
      <div className="rollback-list">
        {entries.map((entry) => (
          <RollbackItem
            key={entry.id}
            entry={entry}
            isLoading={isEntryLoading(entry.id)}
            onRevert={() => void revert(entry.id)}
            onRemove={() => void remove(entry.id)}
          />
        ))}
      </div>
    </div>
  );
}
