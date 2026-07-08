// ============================================================
// SensAi Desktop — Input
// ============================================================

import { forwardRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, className = "", id, ...rest },
  ref,
) {
  const classes = ["input", error && "input--error", className]
    .filter(Boolean)
    .join(" ");

  const inputElement = <input ref={ref} id={id} className={classes} {...rest} />;

  if (!label && !error) {
    return inputElement;
  }

  return (
    <div className="input-group">
      {label && (
        <label className="input-label" htmlFor={id}>
          {label}
        </label>
      )}
      {inputElement}
      {error && <span className="input-error-text">{error}</span>}
    </div>
  );
});
