"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PipaOrb } from "./pipa-orb";
import s from "./hello-title.module.css";

type Phase = "typing" | "message" | "morph" | "done";

// Keys that already played in this page load: navigating away and back (or a
// second instance, e.g. the mobile and desktop layouts) shows the settled title.
const played = new Set<string>();

// Timeline (ms from mount).
const AT = { message: 1100, morph: 2700, done: 3450 };

// The page title arrives as a chat message ("Hi, I'm Chat SDK 👋"), then the
// bubble, avatar and greeting fall away and the words grow into the h1.
export function HelloTitle({
  title = "Chat SDK",
  greeting = "Hi, I'm ",
  emoji = "👋",
  size,
  align = "left",
  className = "",
  once,
  children,
}: {
  title?: string;
  greeting?: string;
  emoji?: string;
  /** Final font size of the h1 in px; the bubble text renders at ~17px. */
  size: number;
  align?: "left" | "center";
  className?: string;
  /** Play only the first time this key mounts in the page load. */
  once?: string;
  /** Content that fades in once the title has settled (lead, chips...). */
  children?: ReactNode;
}) {
  const [skip] = useState(() => once !== undefined && played.has(once));
  const [phase, setPhase] = useState<Phase>(skip ? "done" : "typing");
  const refs = useRef<(HTMLSpanElement | null)[]>([]);

  // Measure each word group so it can animate its width to and from 0.
  useLayoutEffect(() => {
    refs.current.forEach((el) => {
      if (el) el.style.setProperty("--w", `${el.scrollWidth + 2}px`);
    });
  }, []);

  useEffect(() => {
    if (once) played.add(once);
    if (skip) return;
    // Reduced motion: jump straight to the settled title.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setPhase("done"), 0);
      return () => clearTimeout(t);
    }
    const t = [
      setTimeout(() => setPhase("message"), AT.message),
      setTimeout(() => setPhase("morph"), AT.morph),
      setTimeout(() => setPhase("done"), AT.done),
    ];
    return () => t.forEach(clearTimeout);
  }, [once, skip]);

  const vars = { "--s": 17 / size, "--origin": align === "center" ? "center" : "left center" } as CSSProperties;

  return (
    <div className={`${s.root} ${className}`} data-phase={phase} style={vars}>
      <h1
        className="leading-none"
        // Flex centering keeps the (wider, pre-scale) message centered even
        // when it overflows a narrow column; text-align would push it right.
        // A fixed 1em box means the (taller, pre-scale) bubble never changes
        // the layout: nothing below jumps when it settles.
        style={{ fontSize: size, height: "1em", display: "flex", alignItems: "center", justifyContent: align === "center" ? "center" : "flex-start" }}
        aria-label={title}
      >
        <span className={s.title} aria-hidden>
          <span className={s.avatar}>
            <PipaOrb className="size-full" />
          </span>
          <span className={s.bubble}>
            <span className={s.dots}>
              <i />
              <i />
              <i />
            </span>
            <span ref={(el) => { refs.current[0] = el; }} className={`${s.part} ${s.extra}`}>{greeting}</span>
            <span ref={(el) => { refs.current[1] = el; }} className={`${s.part} ${s.core}`}>{title}</span>
            <span ref={(el) => { refs.current[2] = el; }} className={`${s.part} ${s.extra}`}>{` ${emoji}`}</span>
          </span>
        </span>
      </h1>
      {children && <div className={s.reveal}>{children}</div>}
    </div>
  );
}
