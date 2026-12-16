"use client";

import { useCallback, useEffect, useState } from "react";

/** Hitung mundur sederhana untuk tombol "kirim ulang kode". */
export function useCooldown(defaultSeconds = 60) {
  const [left, setLeft] = useState(0);

  const start = useCallback((seconds = defaultSeconds) => setLeft(seconds), [defaultSeconds]);

  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  return { left, start, active: left > 0 };
}
