import { Link } from "@tanstack/react-router";
import { Wind, Github, Twitter, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background/60 py-14">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 font-display text-lg font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-brand to-[oklch(0.7_0.15_210)] text-brand-foreground">
              <Wind className="h-4 w-4" />
            </span>
            AirGuard <span className="text-brand">AI</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Hyperlocal air pollution intelligence, powered by citizens and AI.
          </p>
        </div>
        {[
          { title: "Product", links: ["Features", "Live Map", "AI Analysis", "Route Planner"] },
          { title: "Company", links: ["About", "Careers", "Press", "Contact"] },
          { title: "Resources", links: ["Docs", "API", "Health Advisory", "Status"] },
        ].map((c) => (
          <div key={c.title}>
            <h4 className="text-sm font-semibold">{c.title}</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {c.links.map((l) => (
                <li key={l}><a className="hover:text-foreground" href="#">{l}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-border/60 px-6 pt-6 text-xs text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} AirGuard AI. Breathing better, together.</p>
        <div className="flex gap-3">
          <a href="#" aria-label="Twitter"><Twitter className="h-4 w-4 hover:text-foreground" /></a>
          <a href="#" aria-label="GitHub"><Github className="h-4 w-4 hover:text-foreground" /></a>
          <a href="#" aria-label="LinkedIn"><Linkedin className="h-4 w-4 hover:text-foreground" /></a>
        </div>
      </div>
    </footer>
  );
}