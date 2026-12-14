import type { ReactNode } from "react";

export function Enter({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`docs-enter ${className}`}>{children}</div>;
}
