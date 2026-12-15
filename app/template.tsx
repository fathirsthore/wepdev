"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { tabIndexFor } from "../components/liquid-tabbar/tabs";

// Index tab sebelumnya. Template dibuat ulang tiap pindah halaman,
// jadi nilai ini yang menyimpan "dari mana kita datang".
let prevIndex = -1;

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const idx = tabIndexFor(pathname);

  const dir =
    prevIndex < 0 || idx < 0 || idx === prevIndex ? 0 : idx > prevIndex ? 1 : -1;

  useEffect(() => {
    prevIndex = idx;
  }, [idx]);

  return (
    <div
      className="lg-page"
      data-dir={dir === 1 ? "right" : dir === -1 ? "left" : "none"}
    >
      {children}
    </div>
  );
}
