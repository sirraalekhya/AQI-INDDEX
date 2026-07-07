import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Cloud,
  Gauge,
  Heart,
  MapPin,
  Route as RouteIcon,
  Satellite,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Users,
  Wind,
} from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Section } from "@/components/site/section";
import { AnimatedGlobe } from "@/components/site/animated-globe";
import { LiveAqiCounter } from "@/components/site/live-aqi-counter";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <BackgroundOrbs />
      <Navbar />
      <main className="pt-24">
        <Hero />
        <Features />
        <Workflow />
        <Benefits />
        <Testimonials />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

function BackgroundOrbs() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 -left-24 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,oklch(0.72_0.18_155/.25),transparent_70%)] blur-3xl" />
      <div className="absolute top-40 right-[-160px] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,oklch(0.7_0.15_210/.22),transparent_70%)] blur-3xl" />
      <div className="absolute bottom-[-200px] left-1/3 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,oklch(0.68_0.2_45/.15),transparent_70%)] blur-3xl" />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative mx-auto grid max-w-6xl gap-12 px-6 pb-16 pt-10 md:grid-cols-2 md:pt-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col justify-center"
      >
        <span className="inline-flex w-fit items-center gap-2 rounded-full glass px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3 w-3 text-brand" /> AI + citizens, breathing better together
        </span>
        <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
          The air around you,
          <br />
          <span className="text-gradient-brand">seen clearly.</span>
        </h1>
        <p className="mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">
          AirGuard AI turns citizen photos, ground sensors and satellites into hyperlocal pollution intelligence — with real-time hotspot maps, forecasts, and health guidance for every street.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Button asChild size="lg" className="rounded-xl">
            <Link to="/signup">
              Start monitoring <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-xl">
            <a href="#workflow">See how it works</a>
          </Button>
        </div>
        <div className="mt-8">
          <LiveAqiCounter target={148} />
        </div>
        <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground">
          <Stat value="12k+" label="Reports / day" />
          <Stat value="240" label="Cities live" />
          <Stat value="94%" label="AI accuracy" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.15 }}
        className="relative flex items-center justify-center"
      >
        <AnimatedGlobe />
        <FloatingCard className="absolute -left-2 top-6 hidden sm:flex" delay={0.6}>
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-aq-hazardous/15 text-aq-hazardous">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Hotspot detected</p>
            <p className="text-sm font-medium">Industrial smoke · 3rd Ave</p>
          </div>
        </FloatingCard>
        <FloatingCard className="absolute -bottom-2 right-2 hidden sm:flex" delay={0.9}>
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-aq-good/15 text-aq-good">
            <Heart className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Safe route</p>
            <p className="text-sm font-medium">Home → Office · –38% exposure</p>
          </div>
        </FloatingCard>
      </motion.div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-xl font-semibold">{value}</p>
      <p className="text-[11px] uppercase tracking-widest">{label}</p>
    </div>
  );
}

function FloatingCard({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6 }}
      className={`items-center gap-3 rounded-2xl glass-strong px-3 py-2 shadow-2xl shadow-black/10 animate-float-slow ${className}`}
    >
      {children}
    </motion.div>
  );
}

const features = [
  { icon: Camera, title: "Snap to report", desc: "Upload a photo — AI detects smoke, dust, garbage fires and industrial plumes instantly." },
  { icon: Satellite, title: "Multi-source fusion", desc: "Citizen reports, ground sensors, and satellite feeds fused into one hyperlocal AQI." },
  { icon: Gauge, title: "24h forecasts", desc: "Predict where pollution will spread with hourly AQI forecasts and confidence scores." },
  { icon: RouteIcon, title: "Cleaner routes", desc: "Plan walks, runs and commutes on the route with the lowest pollution exposure." },
  { icon: Shield, title: "Health advisory", desc: "Personalized warnings for children, seniors, and people with asthma." },
  { icon: Trophy, title: "Rewards & impact", desc: "Earn points, badges, and trust score as your reports drive real municipal action." },
];

function Features() {
  return (
    <Section
      id="features"
      eyebrow="Features"
      title={<>An operating system for <span className="text-gradient-brand">clean air.</span></>}
      description="Everything you need to see, understand, and act on the air you breathe."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: i * 0.05 }}
            className="group rounded-2xl glass p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-brand/5"
          >
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand/20 to-[oklch(0.7_0.15_210)]/20 text-brand">
              <f.icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

const steps = [
  { icon: Camera, title: "Capture", desc: "See pollution? Snap a photo, drop a pin. Takes 10 seconds." },
  { icon: Sparkles, title: "AI analyzes", desc: "Our model classifies the pollution type, severity, and estimated AQI impact." },
  { icon: MapPin, title: "Map & alert", desc: "Your report joins the live map. Municipal teams get prioritized alerts." },
  { icon: Wind, title: "City acts", desc: "Response times, resolutions and clean-air impact tracked in the open." },
];

function Workflow() {
  return (
    <Section
      id="workflow"
      eyebrow="How it works"
      title="From one photo to city-wide action."
      description="A four-step loop that turns street-level observation into measurable change."
    >
      <div className="relative grid gap-4 md:grid-cols-4">
        <div className="absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block" />
        {steps.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: i * 0.08 }}
            className="relative rounded-2xl glass p-6"
          >
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-background ring-1 ring-border">
              <s.icon className="h-5 w-5 text-brand" />
            </div>
            <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Step 0{i + 1}</p>
            <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

const benefits = [
  { icon: Users, title: "For citizens", points: ["Real-time neighborhood AQI", "Health advisories tuned to you", "Cleaner routes to work & school", "Rewards for every report"] },
  { icon: Cloud, title: "For municipalities", points: ["Prioritized incident queue", "Team dispatch + resolution SLAs", "Response analytics & heatmaps", "Trust-scored citizen reports"] },
  { icon: TrendingUp, title: "For researchers", points: ["Open hyperlocal datasets", "AI-labeled pollution imagery", "Forecast benchmarks & APIs", "Historical AQI trends"] },
];

function Benefits() {
  return (
    <Section id="benefits" eyebrow="Impact" title="Built for everyone who breathes.">
      <div className="grid gap-4 md:grid-cols-3">
        {benefits.map((b, i) => (
          <motion.div
            key={b.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: i * 0.08 }}
            className="rounded-3xl glass p-7"
          >
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand/15 text-brand">
              <b.icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">{b.title}</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {b.points.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {p}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

const quotes = [
  { name: "Priya S.", role: "Parent, Bengaluru", quote: "I finally know when it's safe to send my kids to the park. AirGuard changed our mornings." },
  { name: "Marco T.", role: "Municipal ops, Milan", quote: "Our response times on illegal burns dropped 41% in the first quarter." },
  { name: "Dr. Amina K.", role: "Pulmonologist", quote: "The hyperlocal AQI is a game-changer for advising patients with asthma and COPD." },
];

function Testimonials() {
  return (
    <Section id="testimonials" eyebrow="Stories" title="Loved by neighborhoods and city halls.">
      <div className="grid gap-4 md:grid-cols-3">
        {quotes.map((q, i) => (
          <motion.figure
            key={q.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: i * 0.08 }}
            className="rounded-3xl glass p-6"
          >
            <div className="flex gap-0.5 text-aq-moderate">
              {Array.from({ length: 5 }).map((_, k) => (
                <Star key={k} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <blockquote className="mt-4 text-sm leading-relaxed text-foreground/90">"{q.quote}"</blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand to-[oklch(0.7_0.15_210)] text-brand-foreground text-xs font-semibold">
                {q.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <p className="text-sm font-medium">{q.name}</p>
                <p className="text-xs text-muted-foreground">{q.role}</p>
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </Section>
  );
}

function CTA() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-[2rem] glass-strong p-10 text-center sm:p-16"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,oklch(0.72_0.18_155/.25),transparent_60%),radial-gradient(circle_at_80%_80%,oklch(0.7_0.15_210/.25),transparent_60%)]" />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to make your city's air visible?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Join thousands of citizens and 240+ cities using AirGuard AI to breathe better every day.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-xl">
              <Link to="/signup">Create your free account</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl">
              <Link to="/login">Sign in</Link>
            </Button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
