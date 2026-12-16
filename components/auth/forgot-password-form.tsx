"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OtpInput } from "@/components/auth/otp-input";
import { useCooldown } from "@/components/auth/use-cooldown";
import { friendlyAuthError } from "@/lib/auth-errors";
import { OTP_LENGTH, RESEND_COOLDOWN_SECONDS } from "@/lib/auth-config";
import { AuthSplitLayout } from "@/components/auth/auth-split-layout";
import { TurnstileWidget, CAPTCHA_ENABLED } from "@/components/auth/turnstile-widget";
import { verifyCaptcha } from "@/lib/captcha-client";

type Step = "request" | "reset";

export function ForgotPasswordForm() {
  const router = useRouter();
  const supabase = createClient();
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (CAPTCHA_ENABLED && !captchaToken) {
      setError("Selesaikan verifikasi CAPTCHA dulu.");
      return;
    }

    setLoading(true);

    if (CAPTCHA_ENABLED) {
      const captcha = await verifyCaptcha(captchaToken);
      if (!captcha.ok) {
        setLoading(false);
        setError(captcha.error ?? "Verifikasi CAPTCHA gagal.");
        return;
      }
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/forgot-password`,
    });

    setLoading(false);
    if (error) {
      setError(friendlyAuthError(error));
      return;
    }
    cooldown.start(RESEND_COOLDOWN_SECONDS);
    setStep("reset");
  }

  async function handleResend() {
    if (cooldown.active) return;
    setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/forgot-password`,
    });
    if (error) {
      setError(friendlyAuthError(error));
      return;
    }
    setResent(true);
    cooldown.start(RESEND_COOLDOWN_SECONDS);
    setTimeout(() => setResent(false), 3000);
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: "recovery",
    });

    if (verifyError) {
      setLoading(false);
      setError(friendlyAuthError(verifyError));
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });

    setLoading(false);
    if (updateError) {
      setError(friendlyAuthError(updateError));
      return;
    }

    fetch("/api/account/log-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method: "password_reset" }),
    }).catch(() => {});

    router.push("/dashboard");
    router.refresh();
  }

  if (step === "reset") {
    return (
      <AuthSplitLayout
        imageSrc="/auth-reset-password.png"
        imageAlt="Reset password Fathir Code"
        eyebrow="atur ulang password"
        title="Hampir selesai."
        subtitle="Masukkan kode dari email dan password baru kamu."
      >
        <form onSubmit={handleReset} className="space-y-6">
          <div>
            <h1 className="text-title text-2xl font-bold text-text">Masukkan kode</h1>
            <p className="mt-1 text-sm text-muted">
              jika email terdaftar, kode dikirim ke <span className="text-text">{email}</span>
            </p>
          </div>

          <OtpInput value={otp} onChange={setOtp} length={OTP_LENGTH} autoFocus />

          <div>
            <Label htmlFor="new_password">Password baru</Label>
            <Input
              id="new_password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="min. 8 characters"
            />
          </div>

          {error && (
            <p className="font-display text-sm text-danger" role="alert">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading || otp.length < OTP_LENGTH} className="w-full font-display">
            {loading ? "memperbarui..." : "Verifikasi & perbarui password"}
          </Button>

          {resent && (
            <p className="text-center font-display text-sm text-signal">kode baru terkirim</p>
          )}
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown.active}
            className="w-full text-center font-display text-sm text-muted hover:text-accent disabled:opacity-60 disabled:hover:text-muted"
          >
            {cooldown.active ? `kirim ulang kode (${cooldown.left} dtk)` : "kirim ulang kode"}
          </button>
          <p className="text-center text-xs text-muted">
            tidak ada di inbox? cek folder spam.{" "}
            <button
              type="button"
              onClick={() => {
                setOtp("");
                setError(null);
                setStep("request");
              }}
              className="text-accent hover:underline"
            >
              salah email?
            </button>
          </p>
        </form>
      </AuthSplitLayout>
    );
  }

  return (
    <AuthSplitLayout
      imageSrc="/auth-reset-password.png"
      imageAlt="Lupa password Fathir Code"
      eyebrow="lupa password?"
      title="Gak masalah, kita bantu."
      subtitle="Masukkan email kamu, kami kirim kode buat atur ulang password."
    >
      <div className="mb-8">
        <h1 className="text-title text-2xl font-bold text-text">Lupa password</h1>
        <p className="mt-1 text-sm text-muted">
          <Link href="/login" className="text-accent hover:underline">
            kembali ke login
          </Link>
        </p>
      </div>

      <form onSubmit={handleRequest} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
        {error && (
          <p className="font-display text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        <TurnstileWidget onToken={setCaptchaToken} />
        <Button type="submit" disabled={loading || (CAPTCHA_ENABLED && !captchaToken)} className="w-full font-display">
          {loading ? "mengirim..." : "Kirim kode OTP"}
        </Button>
      </form>
    </AuthSplitLayout>
  );
}
