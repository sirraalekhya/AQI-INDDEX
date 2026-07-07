import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset password — AirGuard AI" },
      { name: "description", content: "Reset your AirGuard AI password." },
    ],
  }),
  component: ForgotPasswordPage,
});

const schema = z.object({ email: z.string().trim().email("Enter a valid email").max(255) });
type Form = z.infer<typeof schema>;

function ForgotPasswordPage() {
  const { requestReset } = useAuth();
  const [sent, setSent] = useState(false);
  const form = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  async function onSubmit(values: Form) {
    try {
      await requestReset(values.email);
      setSent(true);
      toast.success("Reset link sent");
    } catch {
      toast.error("Something went wrong");
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We'll email you a secure link to set a new password."
      footer={<>Remembered it? <Link to="/login" className="font-medium text-brand hover:underline">Back to sign in</Link></>}
    >
      {sent ? (
        <div className="flex flex-col items-center py-4 text-center">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-aq-good/15 text-aq-good">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm">Check your inbox for a reset link. It may take a minute to arrive.</p>
          <Button variant="outline" className="mt-6 rounded-xl" onClick={() => setSent(false)}>Send another</Button>
        </div>
      ) : (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="email" type="email" placeholder="you@city.org" className="pl-9" autoComplete="email" {...form.register("email")} />
            </div>
            {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
          </div>
          <Button type="submit" className="w-full rounded-xl" size="lg" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send reset link"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}