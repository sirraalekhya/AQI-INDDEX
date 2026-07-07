import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  Crosshair,
  ImagePlus,
  Loader2,
  MapPin,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, type CategoryId } from "@/lib/aqi";
import { MAP_CENTER } from "@/lib/mock-data";

export const Route = createFileRoute("/report")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Report Pollution — AirGuard AI" },
      { name: "description", content: "Upload a photo and pin the location of a pollution incident." },
    ],
  }),
  component: ReportPage,
});

const schema = z.object({
  category: z.enum(["smoke", "dust", "garbage_fire", "construction_dust", "industrial"]),
  description: z.string().trim().min(10, "At least 10 characters").max(500, "Max 500 characters"),
  lat: z.number(),
  lng: z.number(),
  address: z.string().trim().min(2).max(200),
});
type Form = z.infer<typeof schema>;

function ReportPage() {
  const navigate = useNavigate();
  const [image, setImage] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [locating, setLocating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      category: "smoke",
      description: "",
      lat: MAP_CENTER.lat,
      lng: MAP_CENTER.lng,
      address: "Indiranagar, Bengaluru",
    },
  });
  const { register, handleSubmit, watch, setValue, formState } = form;
  const cat = watch("category");
  const lat = watch("lat");
  const lng = watch("lng");

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please upload an image");
    if (file.size > 8 * 1024 * 1024) return toast.error("Image too large (max 8MB)");
    const url = URL.createObjectURL(file);
    setImage(url);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  }, []);

  const detectLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation not supported");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValue("lat", pos.coords.latitude);
        setValue("lng", pos.coords.longitude);
        setValue("address", "Detected location");
        toast.success("Location captured");
        setLocating(false);
      },
      () => {
        toast.error("Couldn't get location");
        setLocating(false);
      },
      { timeout: 8000 },
    );
  };

  const onPickOnMap = (e: React.MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    // Map fake plane (-0.1° span) around center
    const span = 0.1;
    setValue("lng", MAP_CENTER.lng - span / 2 + x * span);
    setValue("lat", MAP_CENTER.lat + span / 2 - y * span);
  };

  const onSubmit = async (values: Form) => {
    if (!image) return toast.error("Please add a photo");
    await new Promise((r) => setTimeout(r, 900));
    toast.success("Report submitted — analyzing…");
    navigate({ to: "/analysis" });
  };

  return (
    <AppShell title="Report pollution" subtitle="A photo and a pin is all we need.">
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* Left: image + description */}
        <div className="space-y-4">
          {/* Upload */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`relative overflow-hidden rounded-3xl glass p-1 transition-all ${dragging ? "ring-2 ring-brand" : ""}`}
          >
            <AnimatePresence mode="wait">
              {image ? (
                <motion.div key="preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="relative">
                  <img src={image} alt="Uploaded" className="aspect-video w-full rounded-[calc(1.5rem-4px)] object-cover" />
                  <button
                    type="button"
                    onClick={() => setImage(null)}
                    className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-background/70 backdrop-blur hover:bg-background"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              ) : (
                <motion.div key="drop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex aspect-video flex-col items-center justify-center rounded-[calc(1.5rem-4px)] bg-background/30 p-6 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand/20 to-[oklch(0.7_0.15_210)]/20 text-brand">
                    <ImagePlus className="h-6 w-6" />
                  </span>
                  <p className="mt-4 font-display text-lg font-semibold">Drop a photo or upload</p>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">JPG, PNG or HEIC · up to 8MB. Real photos help our AI make accurate detections.</p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    <Button type="button" onClick={() => fileInputRef.current?.click()} className="rounded-xl">
                      <Upload className="mr-1.5 h-4 w-4" /> Choose file
                    </Button>
                    <Button type="button" variant="outline" onClick={() => cameraInputRef.current?.click()} className="rounded-xl">
                      <Camera className="mr-1.5 h-4 w-4" /> Use camera
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => handleFile(e.target.files?.[0])} />
          </div>

          {/* Categories */}
          <div className="rounded-3xl glass p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Pollution category</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map((c) => {
                const active = cat === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setValue("category", c.id as CategoryId)}
                    data-active={active}
                    className="flex items-center gap-2 rounded-2xl border border-border bg-background/40 p-3 text-left text-sm transition-all data-[active=true]:border-brand/50 data-[active=true]:bg-brand/10 data-[active=true]:ring-2 data-[active=true]:ring-brand/30 hover:bg-background/60"
                  >
                    <span className="text-xl">{c.emoji}</span>
                    <span className="text-sm font-medium">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div className="rounded-3xl glass p-5">
            <Label htmlFor="description" className="text-xs uppercase tracking-widest text-muted-foreground">Description</Label>
            <Textarea id="description" rows={4} className="mt-2" placeholder="Thick black smoke from a factory chimney visible from 200m…" {...register("description")} />
            {formState.errors.description && <p className="mt-1 text-xs text-destructive">{formState.errors.description.message}</p>}
          </div>
        </div>

        {/* Right: location + submit */}
        <div className="space-y-4">
          <div className="rounded-3xl glass p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Location</p>
              <Button type="button" variant="outline" size="sm" className="rounded-xl" onClick={detectLocation} disabled={locating}>
                {locating ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Crosshair className="mr-1.5 h-3.5 w-3.5" />} Detect GPS
              </Button>
            </div>

            <div
              onClick={onPickOnMap}
              className="relative mt-3 aspect-square cursor-crosshair overflow-hidden rounded-2xl border border-border bg-[radial-gradient(circle_at_30%_30%,oklch(0.35_0.06_220),oklch(0.14_0.03_240))]"
              role="button"
              aria-label="Pick location on map"
            >
              {/* Fake grid */}
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-40">
                {Array.from({ length: 11 }).map((_, i) => (
                  <g key={i} stroke="oklch(1 0 0 / .08)" strokeWidth="0.2">
                    <line x1={i * 10} x2={i * 10} y1="0" y2="100" />
                    <line y1={i * 10} y2={i * 10} x1="0" x2="100" />
                  </g>
                ))}
              </svg>
              {/* Marker */}
              <motion.div
                key={`${lat}-${lng}`}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute -translate-x-1/2 -translate-y-full"
                style={{
                  left: `${((lng - (MAP_CENTER.lng - 0.05)) / 0.1) * 100}%`,
                  top: `${((MAP_CENTER.lat + 0.05 - lat) / 0.1) * 100}%`,
                }}
              >
                <div className="grid h-9 w-9 place-items-center rounded-full bg-brand text-brand-foreground shadow-lg shadow-brand/40">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="mx-auto -mt-1 h-2 w-2 rotate-45 bg-brand" />
              </motion.div>
              <div className="pointer-events-none absolute bottom-2 left-2 rounded-lg bg-background/70 px-2 py-1 text-[10px] backdrop-blur">
                Tap anywhere to place the pin
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <Label className="text-[11px] text-muted-foreground">Latitude</Label>
                <Input readOnly value={lat.toFixed(4)} className="mt-1 font-mono text-xs" />
              </div>
              <div>
                <Label className="text-[11px] text-muted-foreground">Longitude</Label>
                <Input readOnly value={lng.toFixed(4)} className="mt-1 font-mono text-xs" />
              </div>
            </div>
            <div className="mt-2">
              <Label className="text-[11px] text-muted-foreground">Address / landmark</Label>
              <Input className="mt-1" {...register("address")} />
            </div>
          </div>

          <div className="rounded-3xl glass p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="min-w-0 text-sm">
                <p className="font-medium">What happens next?</p>
                <p className="mt-1 text-xs text-muted-foreground">Our AI analyzes your photo in seconds, classifies the pollution, and updates the live map. You'll earn 25 points on submit and 50 more if verified.</p>
              </div>
            </div>
            <Button type="submit" size="lg" className="mt-4 w-full rounded-xl" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit report"}
            </Button>
          </div>
        </div>
      </form>
    </AppShell>
  );
}