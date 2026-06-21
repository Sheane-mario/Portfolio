import { ArrowRight, Braces } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-50"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-grid-mask" />
        <div className="absolute top-16 right-[8%] hidden font-serif text-6xl text-chalk/[0.035] select-none lg:block">
          ∫ f(x) dx = F(x) + C
        </div>
        <div className="absolute right-[18%] bottom-14 hidden font-mono text-sm text-accent/[0.08] select-none md:block">
          {"while (curious) { learn(); build(); }"}
        </div>
      </div>

      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(17rem,0.54fr)] lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <Badge variant="accent">Data · AI/ML · Computer Science</Badge>
          <h1 className="mt-7 font-serif text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-chalk">
            Thoughtful systems,
            <span className="block text-foreground-muted">
              studied in public.
            </span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-foreground-muted sm:text-xl sm:leading-9">
            A professional record of projects, research interests, technical
            writing, continuous learning, and recreational mathematical
            problem solving.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/projects"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-background transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              View projects
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface-1 px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              About this work
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm" aria-hidden="true">
          <div className="absolute -inset-5 border border-border/50" />
          <div className="relative aspect-[4/5] overflow-hidden border border-border-strong bg-surface-1">
            <div className="absolute inset-0 bg-hero-field" />
            <div className="absolute inset-x-6 top-6 flex items-center justify-between border-b border-border pb-4 font-mono text-[0.625rem] tracking-[0.18em] text-foreground-subtle uppercase">
              <span>profile.signal</span>
              <span>01</span>
            </div>
            <div className="absolute inset-0 grid place-items-center">
              <div className="grid size-36 place-items-center rounded-full border border-border-strong bg-background/70 shadow-[0_0_0_16px_rgba(121,199,163,0.025)]">
                <Braces
                  className="size-14 text-accent-strong"
                  strokeWidth={1.2}
                />
              </div>
            </div>
            <div className="absolute inset-x-6 bottom-6 grid grid-cols-3 gap-2 font-mono text-[0.625rem] tracking-wider text-foreground-subtle uppercase">
              <span>observe</span>
              <span className="text-center">model</span>
              <span className="text-right">iterate</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
