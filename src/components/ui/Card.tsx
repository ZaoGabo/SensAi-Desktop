// ============================================================
// SensAi Desktop — Card
// ============================================================

import type { HTMLAttributes, ReactNode } from "react";

function cx(...classes: Array<string | false | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
  children: ReactNode;
}

export function Card({ glow = false, className = "", children, ...rest }: CardProps) {
  return (
    <div className={cx("card", glow && "card--glow", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("card-header", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeaderTitle({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("card-header-title", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardBody({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("card-body", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardFooter({
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("card-footer", className)} {...rest}>
      {children}
    </div>
  );
}
