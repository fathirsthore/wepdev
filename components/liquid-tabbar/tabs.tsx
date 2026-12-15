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
 * Sama dengan bottom nav lama: home, search, dashboard, code, profile.
 */
export const TABS: TabItem[] = [
  {
    href: "/",
    label: "Home",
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
    href: "/dashboard",
    label: "Dashboard",
    icon: svg(
      <>
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" />
      </>
    ),
  },
  {
    href: "/code",
    label: "Code",
    icon: svg(<path d="M8.5 8 4 12l4.5 4M15.5 8 20 12l-4.5 4M13.5 5.5l-3 13" />),
  },
  {
    href: "/dashboard/profile",
    label: "Profil",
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
