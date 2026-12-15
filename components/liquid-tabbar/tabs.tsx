import type { ReactElement } from "react";

export type TabItem = { href: string; label: string; icon: ReactElement };

const svg = (inner: ReactElement) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {inner}
  </svg>
);

/**
 * Ubah href dan label sesuai rute di proyekmu.
 * Urutan array = urutan tab dari kiri ke kanan = dasar arah geser konten.
 */
export const TABS: TabItem[] = [
  {
    href: "/",
    label: "Beranda",
    icon: svg(<path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10" />),
  },
  {
    href: "/produk",
    label: "Produk",
    icon: svg(
      <>
        <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z" />
        <path d="M4 7.5 12 12l8-4.5M12 12v9" />
      </>
    ),
  },
  {
    href: "/downloader",
    label: "Downloader",
    icon: svg(
      <>
        <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
        <path d="M5 19.5h14" />
      </>
    ),
  },
  {
    href: "/akun",
    label: "Akun",
    icon: svg(
      <>
        <circle cx="12" cy="8.5" r="3.5" />
        <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
      </>
    ),
  },
];

/** Index tab untuk sebuah pathname, atau -1 kalau bukan halaman tab. */
export function tabIndexFor(pathname: string | null): number {
  if (!pathname) return -1;
  let best = -1;
  let bestLen = -1;
  TABS.forEach((t, i) => {
    const hit =
      t.href === "/"
        ? pathname === "/"
        : pathname === t.href || pathname.startsWith(t.href + "/");
    if (hit && t.href.length > bestLen) {
      best = i;
      bestLen = t.href.length;
    }
  });
  return best;
}
