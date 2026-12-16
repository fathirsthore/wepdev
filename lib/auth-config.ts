/**
 * Panjang kode OTP email. HARUS sama dengan pengaturan Supabase:
 * Authentication > Sign In / Providers > Email > "Email OTP Length".
 */
export const OTP_LENGTH = 8;

/** Jeda minimal (detik) sebelum boleh minta kode baru. */
export const RESEND_COOLDOWN_SECONDS = 60;
