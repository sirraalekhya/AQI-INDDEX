import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Wind } from "lucide-react";
import type { ReactNode } from "react";
import { AnimatedGlobe } from "@/components/site/animated-globe";
import { LiveAqiCounter } from "@/components/site/live-aqi-counter";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-background text-foreground">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.72_0.18_155/.2),transparent_70%)] blur-3xl" />
        <div className="absolute bottom-[-160px] right-[-160px] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,oklch(0.7_0.15_210/.2),transparent_70%)] blur-3xl" />
      </div>

      <div className="mx-auto grid min-h-dvh max-w-6xl gap-8 px-6 py-6 lg:grid-cols-2 lg:gap-16 lg:py-10">
        {/* Left rail */}
        <div className="flex flex-col">
          <Link to="/" className="inline-flex w-fit items-center gap-2 font-display text-lg font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-brand to-[oklch(0.7_0.15_210)] text-brand-foreground">
              <Wind className="h-4 w-4" />
            </span>
            AirGuard <span className="text-brand">AI</span>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto my-auto w-full max-w-md"
          >
            <Link to="/" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-3 w-3" /> Back to home
            </Link>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-8 rounded-2xl glass p-6 sm:p-7">{children}</div>
            {footer && <div className="mt-4 text-center text-sm text-muted-foreground">{footer}</div>}
          </motion.div>
          <div className="h-6" />
        </div>

        {/* Right visual */}
        <div className="relative hidden overflow-hidden rounded-3xl glass-strong lg:flex">
          <div className="absolute inset-0 grid place-items-center">
            <AnimatedGlobe />
          </div>
          <div className="relative z-10 mt-auto w-full p-8">
            <LiveAqiCounter target={132} label="Live AQI · your neighborhood" />
            <p className="mt-4 max-w-sm font-display text-2xl font-semibold leading-snug">
              "The air moved from an abstract chart into something my whole city can see and act on."
            </p>
            <p className="mt-2 text-xs text-muted-foreground">— Municipal Environment Lead, Pune</p>
          </div>
        </div>
      </div>
    </div>
  );
}