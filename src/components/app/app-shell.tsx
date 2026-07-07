import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/site/navbar";

export function AppShell({
  title,
  subtitle,
  actions,
  children,
  fullBleed = false,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  fullBleed?: boolean;
}) {
  return (
    <div className="relative min-h-dvh bg-background text-foreground">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,oklch(0.72_0.18_155/.18),transparent_70%)] blur-3xl" />
        <div className="absolute top-40 right-[-160px] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,oklch(0.7_0.15_210/.18),transparent_70%)] blur-3xl" />
      </div>
      <Navbar />
      <main className={fullBleed ? "pt-24" : "mx-auto max-w-6xl px-4 pb-16 pt-24 sm:px-6"}>
        {!fullBleed && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:flex sm:items-end sm:justify-between"
          >
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
          </motion.div>
        )}
        {children}
      </main>
    </div>
  );
}