"use client";

import { useEffect, useState } from "react";

/**
 * Shows several short lines in the space of one, crossfading between them with
 * a soft blur (same feel as the Home hero title's blur-in). All lines share one
 * grid cell, so the box is as wide as the longest line and nothing jumps.
 * With reduced motion, the lines are simply joined on one line.
 */
export function RotatingLines({
  lines,
  interval = 6500,
  className = "",
}: {
  lines: string[];
  interval?: number; // ms each line stays visible
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduced || lines.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % lines.length), interval);
    return () => clearInterval(id);
  }, [reduced, lines.length, interval]);

  if (reduced || lines.length < 2) return <p className={className}>{lines.join(" · ")}</p>;

  return (
    <p className={className} style={{ display: "grid" }} aria-label={lines.join(", ")}>
      {lines.map((line, i) => {
        const on = i === index;
        return (
          <span
            key={line}
            aria-hidden
            style={{
              gridArea: "1 / 1",
              opacity: on ? 1 : 0,
              filter: on ? "blur(0)" : "blur(2px)",
              // Soft handoff: the outgoing line fades first, the incoming one
              // follows slightly later and more slowly, so they barely overlap.
              transition: on
                ? "opacity 1200ms cubic-bezier(0.4, 0, 0.2, 1) 300ms, filter 1200ms cubic-bezier(0.4, 0, 0.2, 1) 300ms"
                : "opacity 900ms cubic-bezier(0.4, 0, 0.2, 1), filter 900ms cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            {line}
          </span>
        );
      })}
    </p>
  );
}
