import { cn } from "@/lib/utils";

type SectionContainerProps = React.HTMLAttributes<HTMLElement> & {
  eyebrow?: string;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  container?: "reading" | "standard" | "wide";
};

const containerClasses = {
  reading: "max-w-3xl",
  standard: "max-w-6xl",
  wide: "max-w-7xl",
};

export function SectionContainer({
  eyebrow,
  title,
  description,
  action,
  container = "standard",
  className,
  children,
  ...props
}: SectionContainerProps) {
  return (
    <section
      className={cn(
        "mx-auto w-full px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24",
        containerClasses[container],
        className,
      )}
      {...props}
    >
      {title || eyebrow || description || action ? (
        <div className="mb-9 flex flex-col justify-between gap-6 border-b border-border pb-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            {eyebrow ? (
              <p
                className="mb-3 font-mono text-xs font-medium tracking-[0.2em] text-accent-strong uppercase"
                aria-hidden="true"
              >
                {eyebrow}
              </p>
            ) : null}
            {title ? (
              <h2 className="font-serif text-3xl leading-tight font-semibold text-chalk sm:text-4xl">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-4 text-base leading-7 text-foreground-muted">
                {description}
              </p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
