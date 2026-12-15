"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

type Props = {
  /** Isi yang tampil di atas video (judul, tombol, avatar, dll). */
  children?: ReactNode;
  className?: string;
  /** "hero" untuk banner beranda, "cover" untuk sampul halaman profil. */
  variant?: "hero" | "cover";
  /** Bagian video yang dipertahankan saat dipotong, mis. "70% 30%". */
  position?: string;
  src?: string;
  poster?: string;
};

export default function BannerVideo({
  children,
  className = "",
  variant = "hero",
  position = "70% 30%",
  src = "/media/banner.mp4",
  poster = "/media/banner-poster.jpg",
}: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true; // wajib agar autoplay diizinkan di iOS/Chrome
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const play = () => v.play().catch(() => {});

    const sync = () => (reduce.matches ? v.pause() : play());
    sync();
    reduce.addEventListener("change", sync);

    // Jeda saat banner tidak terlihat supaya hemat baterai.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (reduce.matches) return;
        if (entry.isIntersecting) play();
        else v.pause();
      },
      { threshold: 0.1 }
    );
    io.observe(v);

    return () => {
      reduce.removeEventListener("change", sync);
      io.disconnect();
    };
  }, []);

  return (
    <div
      className={`lg-banner lg-banner--${variant} ${className}`}
      style={{ "--lg-banner-pos": position } as CSSProperties}
    >
      <video
        ref={ref}
        className="lg-banner__video"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="lg-banner__body">{children}</div>
    </div>
  );
}
