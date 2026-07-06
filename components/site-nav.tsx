"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Map, Camera, LayoutDashboard, ShieldCheck, Wind } from "lucide-react"
import { cn } from "@/lib/utils"

const links = [
  { href: "/", label: "Public Map", icon: Map },
  { href: "/report", label: "Report", icon: Camera },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/verify", label: "Verify", icon: ShieldCheck },
]

export function SiteNav() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-[1100] border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="mx-auto flex h-14 w-full max-w-[1600px] items-center gap-2 px-3 sm:px-4">
        <Link href="/" className="mr-2 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Wind className="h-4 w-4" aria-hidden />
          </span>
          <span className="hidden text-sm font-semibold tracking-tight sm:inline">
            AirWatch <span className="text-muted-foreground">Neighbourhood</span>
          </span>
        </Link>

        <nav className="flex flex-1 items-center gap-1" aria-label="Primary">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            )
          })}
        </nav>

        <span className="hidden items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground md:flex">
          <span className="h-2 w-2 rounded-full bg-[var(--color-aqi-good)]" aria-hidden />
          Pilot: Rivermont
        </span>
      </div>
    </header>
  )
}
