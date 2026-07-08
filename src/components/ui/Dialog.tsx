// ============================================================
// SensAi Desktop — Dialog
// ============================================================

import type { MouseEvent, ReactNode } from "react";

export interface DialogProps {
  open: boolean;
  onClose?: () => void;
  children: ReactNode;
}

export function Dialog({ open, onClose, children }: DialogProps) {
  if (!open) return null;

  const stopPropagation = (e: MouseEvent<HTMLDivElement>) => e.stopPropagation();

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={stopPropagation}>
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({ children }: { children: ReactNode }) {
  return (
    <div className="dialog-header">
      <h2 className="dialog-title">{children}</h2>
    </div>
  );
}

export function DialogBody({ children }: { children: ReactNode }) {
  return <div className="dialog-body">{children}</div>;
}

export function DialogActions({ children }: { children: ReactNode }) {
  return <div className="dialog-actions">{children}</div>;
}
