import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Menu, Moon, Sun, Wind, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/theme-context";

const landingLinks = [
  { label: "Product", href: "/#features" },
  { label: "How it works", href: "/#workflow" },
  { label: "Impact", href: "/#benefits" },
  { label: "Stories", href: "/#testimonials" },
];

const appLinks = [
  { label: "Dashboard", to: "/dashboard" as const },
  { label: "Live Map", to: "/map" as const },
  { label: "Report", to: "/report" as const },
];

export function Navbar() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLanding = pathname === "/";

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div className="mx-auto mt-3 flex max-w-6xl items-center justify-between rounded-2xl glass px-4 py-2.5 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-brand to-[oklch(0.7_0.15_210)] text-brand-foreground">
            <Wind className="h-4 w-4" />
          </span>
          <span>AirGuard <span className="text-brand">AI</span></span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {isLanding
            ? landingLinks.map((n) => (
                <a key={n.href} href={n.href} className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground">
                  {n.label}
                </a>
              ))
            : appLinks.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground data-[active=true]:bg-accent data-[active=true]:text-foreground"
                  data-active={pathname === n.to || (n.to !== "/" && pathname.startsWith(n.to))}
                >
                  {n.label}
                </Link>
              ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme" className="rounded-xl">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          {isLanding ? (
            <Button asChild size="sm" className="rounded-xl">
              <Link to="/dashboard">Open app</Link>
            </Button>
          ) : (
            <Button asChild size="sm" className="rounded-xl">
              <Link to="/report">+ Report</Link>
            </Button>
          )}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="mx-auto mt-2 flex max-w-6xl flex-col gap-1 rounded-2xl glass p-3 md:hidden">
          {(isLanding ? landingLinks : []).map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
              {n.label}
            </a>
          ))}
          {appLinks.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm hover:bg-accent">
              {n.label}
            </Link>
          ))}
        </div>
      )}
    </motion.header>
  );
}