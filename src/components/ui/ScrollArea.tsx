// ============================================================
// SensAi Desktop — ScrollArea
// ============================================================

import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  function ScrollArea({ className = "", children, ...rest }, ref) {
    return (
      <div ref={ref} className={["scroll-area", className].filter(Boolean).join(" ")} {...rest}>
        {children}
      </div>
    );
  },
);
