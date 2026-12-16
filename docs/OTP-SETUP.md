# Checklist OTP email (Supabase Auth + Brevo SMTP)

Kode OTP dikirim oleh **Supabase Auth**, lewat SMTP **Brevo**. Dua hal harus cocok
dengan kode aplikasi: panjang kode (`OTP_LENGTH` di `lib/auth-config.ts`) dan template email.

## 1. Supabase > Authentication > Emails > SMTP Settings
- Enable custom SMTP: ON
- Host `smtp-relay.brevo.com`, port `587`
- Username: login SMTP dari Brevo (SMTP & API > SMTP). Password: **SMTP key** (bukan API key v3).
- Sender email: `noreply@fathirsthore.my.id` (domain ini sudah terautentikasi di Brevo)
- Sender name: `Fathir Code`

## 2. Supabase > Authentication > Sign In / Providers > Email
- Confirm email: ON
- Email OTP Length: **8** (harus sama dengan `OTP_LENGTH`)
- Email OTP Expiration: 600 detik disarankan

## 3. Supabase > Authentication > Emails > Templates
Tempel isi file di `docs/email-templates/` (semua memakai `{{ .Token }}`):
| Template Supabase | File | Subject |
| --- | --- | --- |
| Confirm signup | `confirm-signup.html` | `Kode verifikasi Fathir Code: {{ .Token }}` |
| Reset password | `recovery.html` | `Kode atur ulang password: {{ .Token }}` |
| Change email address | `email-change.html` | `Kode konfirmasi email baru: {{ .Token }}` |

Template bawaan Supabase hanya berisi tombol link (`{{ .ConfirmationURL }}`), tanpa kode.
Kalau template tidak diganti, form OTP tidak akan pernah menerima kode.

## 4. Supabase > Authentication > Rate Limits
- "Rate limit for sending emails" dengan SMTP sendiri biasanya 30/jam untuk seluruh project.
  Naikkan kalau trafik daftar sering melebihi itu.

## 5. Vercel > Environment Variables
- `BREVO_API_KEY` (v3 API key) untuk email notifikasi (`lib/email/brevo.ts`)
- Opsional: `BREVO_SENDER_EMAIL` dan `BREVO_SENDER_NAME` (default `noreply@fathirsthore.my.id`)

## 6. Brevo
- Domain `fathire.store` dan `fathirstore.my.id` berstatus belum terautentikasi. Jangan dipakai
  sebagai pengirim sampai DNS (DKIM/DMARC) selesai.
