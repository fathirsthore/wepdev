"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type {
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import { TABS, tabIndexFor } from "./tabs";

/** Seberapa jauh (px) lensa boleh melewati tepi bar. */
const GIVE = 14;

/** Resistansi karet: makin jauh ditarik makin berat, maksimal `max`. */
const rubber = (d: number, max: number) => max * (1 - Math.exp(-d / max));

export default function LiquidTabBar() {
  const pathname = usePathname();
  const router = useRouter();

  const navRef = useRef<HTMLElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLLIElement | null)[]>([]);
  const drag = useRef<{ id: number; cx: number } | null>(null);
  const swallowClick = useRef(false);
  const hotRef = useRef<number | null>(null);

  const activeIndex = tabIndexFor(pathname);
  const [pending, setPending] = useState<number | null>(null);
  const [pressed, setPressed] = useState(false);
  const [hot, setHot] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  // Tab yang tampil aktif: tujuan yang baru dilepas, atau tab dari URL.
  const shown = pending ?? activeIndex;

  useEffect(() => {
    setPending(null);
  }, [pathname]);

  // Prefetch semua tab setelah halaman tenang, supaya perpindahan terasa instan.
  useEffect(() => {
    const id = window.setTimeout(() => {
      TABS.forEach((t) => router.prefetch(t.href));
    }, 300);
    return () => window.clearTimeout(id);
  }, [router]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const geometry = useCallback(
    () =>
      cellRefs.current.map((el) => ({
        left: el?.offsetLeft ?? 0,
        width: el?.offsetWidth ?? 0,
      })),
    []
  );

  const placeAt = useCallback(
    (i: number) => {
      const lens = lensRef.current;
      const g = geometry()[i];
      if (!lens || !g) return;
      lens.style.setProperty("--x", `${g.left}px`);
      lens.style.setProperty("--w", `${g.width}px`);
      lens.style.setProperty("--dot-x", "0px");
    },
    [geometry]
  );

  // Pil meluncur ke tab aktif (CSS transition dengan overshoot = pantulan).
  useLayoutEffect(() => {
    if (shown < 0 || drag.current) return;
    placeAt(shown);
  }, [shown, placeAt]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (!drag.current && shown >= 0) placeAt(shown);
    });
    ro.observe(nav);
    return () => ro.disconnect();
  }, [shown, placeAt]);

  const nearest = (cx: number) => {
    let best = 0;
    let bestDist = Infinity;
    geometry().forEach((t, i) => {
      const d = Math.abs(t.left + t.width / 2 - cx);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  };

  const moveTo = (x: number) => {
    const lens = lensRef.current;
    const g = geometry();
    if (!lens || !g.length || !drag.current) return;
    const w = g[0].width;
    const lo = g[0].left + w / 2;
    const hi = g[g.length - 1].left + g[g.length - 1].width / 2;

    let cx = x;
    if (x < lo) cx = lo - rubber(lo - x, GIVE);
    else if (x > hi) cx = hi + rubber(x - hi, GIVE);

    drag.current.cx = cx;
    lens.style.setProperty("--x", `${cx - w / 2}px`);
    const dot = Math.max(-w / 2 + 8, Math.min(w / 2 - 8, x - cx));
    lens.style.setProperty("--dot-x", `${dot}px`);

    const n = nearest(cx);
    if (hotRef.current !== n) {
      hotRef.current = n;
      router.prefetch(TABS[n].href); // mulai muat tujuan selagi jari masih menekan
    }
    setHot((prev) => (prev === n ? prev : n));
  };

  const localX = (e: ReactPointerEvent<HTMLElement>) => {
    const rect = navRef.current!.getBoundingClientRect();
    return e.clientX - rect.left;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // biarkan "buka di tab baru"
    const nav = navRef.current;
    if (!nav) return;
    nav.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, cx: 0 };
    swallowClick.current = false;
    moveTo(localX(e));
    setPressed(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (!drag.current || e.pointerId !== drag.current.id) return;
    moveTo(localX(e));
  };

  const finish = (e: ReactPointerEvent<HTMLElement>, commit: boolean) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    hotRef.current = null;
    const nav = navRef.current;
    if (nav?.hasPointerCapture(e.pointerId)) nav.releasePointerCapture(e.pointerId);

    const idx = commit ? nearest(d.cx) : shown;
    setPressed(false);
    setHot(null);
    if (idx < 0) return;

    placeAt(idx); // menempel ke tab terdekat
    if (!commit) return;

    swallowClick.current = true;
    window.setTimeout(() => {
      swallowClick.current = false;
    }, 80);

    if (idx !== activeIndex) {
      setPending(idx);
      router.push(TABS[idx].href);
    } else {
      setPending(null);
    }
  };

  // Klik dari sentuhan/mouse sudah ditangani di pointerup. Enter di keyboard (detail 0) tetap lewat.
  const onClickCapture = (e: ReactMouseEvent) => {
    if (swallowClick.current && e.detail !== 0) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <nav
      ref={navRef}
      className="lt"
      data-liquid
      aria-label="Navigasi utama"
      data-ready={ready || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => finish(e, true)}
      onPointerCancel={(e) => finish(e, false)}
      onClickCapture={onClickCapture}
      onContextMenu={(e) => {
        if (drag.current) e.preventDefault();
      }}
    >
      <div className="lt__bg" aria-hidden="true" />

      <div
        ref={lensRef}
        className={`lt__lens${pressed ? " is-pressed" : ""}`}
        data-hidden={shown < 0 || undefined}
        aria-hidden="true"
      >
        <div className="lt__glass" />
        <div className="lt__dot" />
      </div>

      <ul className="lt__list" style={{ gridTemplateColumns: `repeat(${TABS.length}, 1fr)` }}>
        {TABS.map((t, i) => (
          <li
            key={t.href}
            ref={(el) => {
              cellRefs.current[i] = el;
            }}
            className="lt__cell"
          >
            <Link
              href={t.href}
              draggable={false}
              className="lt__item"
              aria-current={i === activeIndex ? "page" : undefined}
              data-active={i === shown || undefined}
              data-hot={(pressed && hot === i) || undefined}
            >
              <span className="lt__icon">{t.icon}</span>
              <span className="lt__label">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
