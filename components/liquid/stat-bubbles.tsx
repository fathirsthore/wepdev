"use client";

import { useState } from "react";

const TONES = ["cyan", "violet", "electric", "aqua"] as const;
type Tone = (typeof TONES)[number];

export type BubbleItem = { label: string; value: string };

function Bubble({ item, tone }: { item: BubbleItem; tone: Tone }) {
  const [wobble, setWobble] = useState(false);
  const long = item.value.length > 6;

  return (
    <li className={`lg-bubble lg-tone-${tone}`} data-liquid>
      <div
        className={`lg-bubble__body${wobble ? " is-wobble" : ""}`}
        onPointerDown={() => setWobble(true)}
        onAnimationEnd={() => setWobble(false)}
      >
        <span className={`lg-bubble__value${long ? " lg-bubble__value--long" : ""}`}>
          {item.value}
        </span>
        <span className="lg-bubble__label">{item.label}</span>
      </div>
    </li>
  );
}

/** Statistik berbentuk gelembung kaca: melayang, membal saat disentuh, dan lentur saat di-scroll. */
export function StatBubbles({
  items,
  size = "md",
}: {
  items: BubbleItem[];
  size?: "md" | "sm";
}) {
  return (
    <ul className={`lg-bubbles${size === "sm" ? " lg-bubbles--sm" : ""}`}>
      {items.map((item, i) => (
        <Bubble key={item.label} item={item} tone={TONES[i % TONES.length]} />
      ))}
    </ul>
  );
}
