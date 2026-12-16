const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

// Pengirim HARUS memakai domain yang sudah terautentikasi di Brevo
// (Brevo > Senders, Domains & Dedicated IPs). Saat ini yang terautentikasi:
// fathirsthore.my.id. Domain lain (mis. fathire.store) belum terverifikasi,
// sehingga email gampang masuk spam atau ditolak.
// Bisa diganti lewat env BREVO_SENDER_EMAIL / BREVO_SENDER_NAME.
const DEFAULT_SENDER = {
  name: process.env.BREVO_SENDER_NAME || "Fathir Code",
  email: process.env.BREVO_SENDER_EMAIL || "noreply@fathirsthore.my.id",
};

const TIMEOUT_MS = 8000;

type SendResult =
  | { ok: true; messageId?: string }
  | { ok: false; skipped?: boolean; status?: number; error?: string };

async function postOnce(apiKey: string, body: unknown): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function sendTransactionalEmail({
  to,
  subject,
  html,
  tags,
}: {
  to: { email: string; name?: string }[];
  subject: string;
  html: string;
  tags?: string[];
}): Promise<SendResult> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.error("[brevo] BREVO_API_KEY belum diset — email tidak dikirim");
    return { ok: false, skipped: true, error: "BREVO_API_KEY missing" };
  }

  const body = { sender: DEFAULT_SENDER, to, subject, htmlContent: html, ...(tags ? { tags } : {}) };

  // Maksimal 2 percobaan: ulangi hanya untuk timeout, 429, dan error server (5xx).
  let lastError = "unknown";
  let lastStatus: number | undefined;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await postOnce(apiKey, body);
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as { messageId?: string };
        return { ok: true, messageId: data.messageId };
      }
      lastStatus = res.status;
      lastError = await res.text();
      console.error(`[brevo] kirim gagal (${res.status}), percobaan ${attempt}: ${lastError}`);
      if (res.status < 500 && res.status !== 429) break; // 4xx lain: ulangi tidak ada gunanya
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      console.error(`[brevo] request error, percobaan ${attempt}: ${lastError}`);
    }
    if (attempt < 2) await new Promise((r) => setTimeout(r, 600));
  }

  return { ok: false, status: lastStatus, error: lastError };
}
