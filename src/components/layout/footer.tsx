import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

const footerLinks = [
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Writing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-1">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_auto] md:items-end lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <span
              className="grid size-8 place-items-center border border-border-strong font-serif text-lg text-chalk"
              aria-hidden="true"
            >
              λ
            </span>
            <p className="font-serif text-lg font-semibold text-chalk">
              A portfolio of deliberate work.
            </p>
          </div>
          <p className="mt-4 max-w-xl text-sm leading-6 text-foreground-muted">
            Exploring data, intelligent systems, software engineering, and
            mathematical problem solving with curiosity and care.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {footerLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex items-center gap-1 text-sm text-foreground-muted underline decoration-border-strong underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  {label}
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5"
                    strokeWidth={1.75}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 font-mono text-xs tracking-wide text-foreground-subtle sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Portfolio owner.</p>
          <p>Built with Next.js · Typeset for the web</p>
        </div>
      </div>
    </footer>
  );
}
