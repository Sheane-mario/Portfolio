import { Sigma } from "lucide-react";

export function JournalDisclaimer({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      className={
        compact
          ? "border-l-2 border-accent/60 bg-accent-muted px-4 py-3"
          : "grid gap-4 border border-border-strong bg-accent-muted p-5 sm:grid-cols-[auto_1fr]"
      }
      aria-label="Journal context"
    >
      {!compact ? (
        <Sigma
          aria-hidden="true"
          className="size-6 text-accent-strong"
          strokeWidth={1.5}
        />
      ) : null}
      <div>
        <p className="font-semibold text-foreground">
          A recreational mathematics journal
        </p>
        <p className="mt-1 text-sm leading-6 text-foreground-muted">
          This is hobby problem solving for curiosity, learning, and fun—not
          professional mathematics research or a claim of professional
          mathematician status.
        </p>
      </div>
    </aside>
  );
}
