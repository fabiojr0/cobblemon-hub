import * as React from "react";
import { cn } from "@/lib/utils";

interface PageShellProps {
  title: string;
  description?: string;
  eyebrow?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function PageShell({
  title,
  description,
  eyebrow,
  badge,
  actions,
  children,
  className,
}: PageShellProps) {
  return (
    <div
      className={cn("flex flex-col gap-6 md:gap-8 page-enter", className)}
    >
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 min-w-0">
          {eyebrow && (
            <div className="font-pixel text-[10px] uppercase tracking-[0.3em] text-primary inline-flex items-center gap-2">
              <span className="size-1 rounded-full bg-primary shadow-[0_0_6px_var(--primary)]" />
              {eyebrow}
            </div>
          )}
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-3xl md:text-4xl font-bold leading-tight tracking-tight">
              {title}
            </h1>
            {badge}
          </div>
          {description && (
            <p className="text-sm md:text-base text-muted-foreground max-w-2xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {actions}
          </div>
        )}
      </header>
      <div className="flex flex-col gap-6">{children}</div>
    </div>
  );
}
