"use client"

import dynamic from "next/dynamic"
import { Loader2 } from "lucide-react"

const PollutionMap = dynamic(() => import("@/components/pollution-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      <span className="ml-2 text-sm">Loading map…</span>
    </div>
  ),
})

export { PollutionMap as MapView }
