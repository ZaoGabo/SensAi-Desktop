// ============================================================
// SensAi Desktop — Badge
// ============================================================

import type { HTMLAttributes, ReactNode } from "react";

export type BadgeVariant = "success" | "warning" | "error" | "info" | "neutral";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
  children: ReactNode;
}

export function Badge({
  variant = "neutral",
  dot = false,
  className = "",
  children,
  ...rest
}: BadgeProps) {
  const classes = ["badge", `badge--${variant}`, className].filter(Boolean).join(" ");

  return (
    <span className={classes} {...rest}>
      {dot && <span className="badge-dot" />}
      {children}
    </span>
  );
}
