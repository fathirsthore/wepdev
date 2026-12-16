type AuthErrorLike = { message?: string; code?: string; status?: number } | null | undefined;

/** Ubah error Supabase Auth jadi pesan Bahasa Indonesia yang jelas. */
export function friendlyAuthError(err: AuthErrorLike): string {
  const code = err?.code ?? "";
  const msg = (err?.message ?? "").toLowerCase();

  if (code === "over_email_send_rate_limit" || msg.includes("rate limit") || msg.includes("security purposes")) {
    const m = /after (\d+) seconds?/.exec(msg);
    return m
      ? `Terlalu cepat. Coba lagi dalam ${m[1]} detik.`
      : "Terlalu banyak permintaan kode. Tunggu beberapa menit lalu coba lagi.";
  }
  if (code === "otp_expired" || msg.includes("expired") || (msg.includes("invalid") && msg.includes("token"))) {
    return "Kode salah atau sudah kedaluwarsa. Minta kode baru lalu coba lagi.";
  }
  if (code === "user_already_exists" || code === "email_exists" || msg.includes("already registered")) {
    return "Email ini sudah terdaftar. Silakan login.";
  }
  if (code === "weak_password" || msg.includes("password should")) {
    return "Password terlalu lemah. Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.";
  }
  if (code === "same_password") {
    return "Password baru tidak boleh sama dengan password lama.";
  }
  if (code === "email_address_invalid" || msg.includes("invalid email") || msg.includes("unable to validate email")) {
    return "Format email tidak valid.";
  }
  if (msg.includes("error sending") || code === "unexpected_failure") {
    return "Gagal mengirim email. Coba lagi sebentar lagi.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network")) {
    return "Koneksi bermasalah. Periksa internetmu lalu coba lagi.";
  }
  return err?.message || "Terjadi kesalahan. Coba lagi.";
}
