// ============================================================
// SensAi Desktop — Estado de optimizaciones (dashboard)
// ============================================================

import { useMemo } from "react";
import { useRollback } from "../../hooks/useRollback";
import { ACTION_REGISTRY, CATEGORY_COLORS } from "../../lib/constants";

const CATEGORY_LABELS: Record<string, string> = {
  rendimiento: "Rendimiento",
  red: "Red",
  visual: "Visual y latencia",
  servicios: "Servicios",
  sistema: "Sistema",
};

export function OptimizationStatus() {
  const { entries, isLoading, error } = useRollback();

  const categorias = useMemo(() => {
    const appliedIds = new Set(entries.map((e) => e.actionId));
    const grouped = new Map<string, { total: number; aplicadas: number }>();

    for (const def of Object.values(ACTION_REGISTRY)) {
      const current = grouped.get(def.categoria) ?? { total: 0, aplicadas: 0 };
      current.total += 1;
      if (appliedIds.has(def.id)) current.aplicadas += 1;
      grouped.set(def.categoria, current);
    }

    return Array.from(grouped.entries()).map(([categoria, stats]) => ({
      categoria,
      ...stats,
      pct: stats.total > 0 ? Math.round((stats.aplicadas / stats.total) * 100) : 0,
    }));
  }, [entries]);

  if (isLoading && entries.length === 0) {
    return <p className="text-muted">Cargando estado de optimizaciones...</p>;
  }

  if (error) {
    return <p className="text-danger">{error}</p>;
  }

  return (
    <div className="opt-status-list">
      {categorias.map((cat) => (
        <div className="opt-status-item" key={cat.categoria}>
          <span
            className="badge-dot"
            style={{ background: CATEGORY_COLORS[cat.categoria] ?? "currentColor" }}
          />
          <span className="opt-status-name">
            {CATEGORY_LABELS[cat.categoria] ?? cat.categoria}
          </span>
          <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
            {cat.aplicadas}/{cat.total}
          </span>
          <div className="opt-progress-bar">
            <div className="opt-progress-fill" style={{ width: `${cat.pct}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
