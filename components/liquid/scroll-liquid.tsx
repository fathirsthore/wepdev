"use client";

import { useEffect } from "react";

/**
 * Menghitung kecepatan scroll dan menuliskannya ke CSS variable
 * --lg-vel (−1..1) dan --lg-vel-abs (0..1) pada elemen [data-liquid].
 * Dengan efek pegas, jadi bentuk gelembung sedikit memantul saat scroll berhenti.
 */
export default function ScrollLiquid() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    let nodes: HTMLElement[] = [];
    let lastY = window.scrollY;
    let pos = 0;
    let vel = 0;
    let raf = 0;
    let running = false;

    const apply = () => {
      const v = pos.toFixed(3);
      const a = Math.abs(pos).toFixed(3);
      for (const el of nodes) {
        el.style.setProperty("--lg-vel", v);
        el.style.setProperty("--lg-vel-abs", a);
      }
    };

    const tick = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      const target = Math.max(-1, Math.min(1, dy / 28));

      vel = (vel + (target - pos) * 0.14) * 0.78;
      pos += vel;
      apply();

      if (Math.abs(pos) < 0.004 && Math.abs(vel) < 0.004 && Math.abs(dy) < 0.5) {
        pos = 0;
        vel = 0;
        apply();
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (running) return;
      nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-liquid]"));
      if (!nodes.length) return;
      lastY = window.scrollY;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
