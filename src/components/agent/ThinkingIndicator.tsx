// ============================================================
// SensAi Desktop — Indicador "pensando..."
// ============================================================

export function ThinkingIndicator() {
  return (
    <div className="thinking-indicator">
      <div className="thinking-dots">
        <span className="thinking-dot" />
        <span className="thinking-dot" />
        <span className="thinking-dot" />
      </div>
      <span className="thinking-text">SensAi esta pensando...</span>
    </div>
  );
}
