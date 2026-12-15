import type { ReactElement } from "react";

export type TabItem = {
  href: string;
  label: string;
  icon: ReactElement;
  /** Prefix rute lain yang dianggap bagian dari tab ini. */
  also?: string[];
};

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
 * Urutan array = urutan tab dari kiri ke kanan = dasar arah geser konten.
 */
export const TABS: TabItem[] = [
  {
    href: "/",
    label: "Beranda",
    also: ["/script"],
    icon: svg(<path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10" />),
  },
  {
    href: "/search",
    label: "Cari",
    icon: svg(
      <>
        <circle cx="11" cy="11" r="6.5" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
  },
  {
    href: "/code",
    label: "Code",
    icon: svg(<path d="M8.5 8 4 12l4.5 4M15.5 8 20 12l-4.5 4M13.5 5.5l-3 13" />),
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
    href: "/panel-hosting",
    label: "Hosting",
    icon: svg(
      <>
        <rect x="4" y="4" width="16" height="6.5" rx="2" />
        <rect x="4" y="13.5" width="16" height="6.5" rx="2" />
        <path d="M8 7.25h.01M8 16.75h.01" />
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
    for (const base of [t.href, ...(t.also ?? [])]) {
      const hit =
        base === "/"
          ? pathname === "/"
          : pathname === base || pathname.startsWith(base + "/");
      if (hit && base.length > bestLen) {
        best = i;
        bestLen = base.length;
      }
    }
  });
  return best;
}
