import { CircleDashed } from "lucide-react";

import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-64 flex-col items-center justify-center border border-dashed border-border-strong bg-surface-1/55 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="grid size-11 place-items-center rounded-full border border-border bg-surface-2 text-foreground-muted">
        <CircleDashed aria-hidden="true" className="size-5" />
      </span>
      <h2 className="mt-5 font-serif text-xl font-semibold text-chalk">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-foreground-muted">
        {description}
      </p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
