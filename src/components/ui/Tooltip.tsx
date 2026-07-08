// ============================================================
// SensAi Desktop — Tooltip
// ============================================================

import type { ReactNode } from "react";

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Tooltip({ content, children, className = "" }: TooltipProps) {
  return (
    <span className={["tooltip-wrapper", className].filter(Boolean).join(" ")}>
      {children}
      <span className="tooltip-content">{content}</span>
    </span>
  );
}
