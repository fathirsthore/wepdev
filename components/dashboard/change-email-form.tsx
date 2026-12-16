"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OtpInput } from "@/components/auth/otp-input";
import { useCooldown } from "@/components/auth/use-cooldown";
import { friendlyAuthError } from "@/lib/auth-errors";
import { OTP_LENGTH, RESEND_COOLDOWN_SECONDS } from "@/lib/auth-config";

export function ChangeEmailForm({ currentEmail }: { currentEmail: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState<"form" | "otp">("form");
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.updateUser({ email: newEmail });

    setLoading(false);
    if (error) {
      setError(friendlyAuthError(error));
      return;
    }
    cooldown.start(RESEND_COOLDOWN_SECONDS);
    setStep("otp");
  }

  async function handleResend() {
    if (cooldown.active) return;
    setError(null);
    const { error } = await supabase.auth.resend({ type: "email_change", email: newEmail });
    if (error) {
      setError(friendlyAuthError(error));
      return;
    }
    setResent(true);
    cooldown.start(RESEND_COOLDOWN_SECONDS);
    setTimeout(() => setResent(false), 3000);
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.verifyOtp({
      email: newEmail,
      token: otp,
      type: "email_change",
    });

    setLoading(false);
    if (error) {
      setError(friendlyAuthError(error));
      return;
    }
    router.refresh();
  }

  if (step === "otp") {
    return (
      <form onSubmit={handleVerify} className="space-y-3 max-w-sm">
        <p className="font-data text-xs text-muted">
          kode dikirim ke <span className="text-text">{newEmail}</span>
        </p>
        <OtpInput value={otp} onChange={setOtp} length={OTP_LENGTH} autoFocus />
        {error && <p className="font-data text-xs text-danger">{error}</p>}
        <Button type="submit" size="sm" disabled={loading || otp.length < OTP_LENGTH}>
          {loading ? "memverifikasi..." : "verifikasi email baru"}
        </Button>
        {resent && <p className="font-data text-xs text-signal">kode baru terkirim</p>}
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown.active}
          className="block font-data text-xs text-muted hover:text-accent disabled:opacity-60 disabled:hover:text-muted"
        >
          {cooldown.active ? `kirim ulang kode (${cooldown.left} dtk)` : "kirim ulang kode"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequest} className="space-y-3 max-w-sm">
      <div>
        <Label>Email saat ini</Label>
        <p className="font-data text-sm text-muted">{currentEmail}</p>
      </div>
      <div>
        <Label htmlFor="new_email">Email baru</Label>
        <Input
          id="new_email"
          type="email"
          required
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          placeholder="email-baru@example.com"
        />
      </div>
      {error && <p className="font-data text-xs text-danger">{error}</p>}
      <Button type="submit" size="sm" disabled={loading}>
        {loading ? "mengirim..." : "kirim kode verifikasi"}
      </Button>
    </form>
  );
}
