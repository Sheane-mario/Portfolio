"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const navigation = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/competitive-programming", label: "CP" },
  { href: "/contact", label: "Contact" },
  { href: "/reading", label: "Reading" },
  { href: "/math-journal", label: "Math Journal" },
  { href: "/certifications", label: "Certifications" },
  { href: "/blog", label: "Blog" },
] as const;

function isCurrentRoute(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          aria-label="Portfolio home"
        >
          <span
            className="grid size-8 place-items-center border border-border-strong bg-surface-1 font-serif text-lg text-chalk transition-colors group-hover:border-accent/50"
            aria-hidden="true"
          >
            λ
          </span>
          <span className="font-serif text-base font-semibold tracking-wide text-foreground">
            Portfolio
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navigation.map(({ href, label }) => {
            const isCurrent = isCurrentRoute(pathname, href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "relative px-3 py-2 text-sm font-medium text-foreground-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  isCurrent &&
                    "text-foreground after:absolute after:inset-x-3 after:-bottom-[0.8125rem] after:h-px after:bg-accent",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <button
          ref={triggerRef}
          type="button"
          className="grid size-11 place-items-center border border-border bg-surface-1 text-foreground lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      {isOpen ? (
        <nav
          id="mobile-navigation"
          className="border-t border-border bg-surface-1 px-4 py-4 lg:hidden"
          aria-label="Mobile primary"
        >
          <div className="mx-auto grid max-w-7xl gap-1">
            {navigation.map(({ href, label }) => {
              const isCurrent = isCurrentRoute(pathname, href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "min-h-11 border-l-2 border-transparent px-4 py-3 text-sm font-medium text-foreground-muted hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    isCurrent &&
                      "border-accent bg-accent-muted text-accent-strong",
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
