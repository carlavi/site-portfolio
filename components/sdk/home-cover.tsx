"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { content } from "./content";
import { ProductCard, Surface } from "./sdk-ui";

// Home card cover for the Yalo Chat SDK project: a real SDK product card
// floating in a glassy frame, wired to a Yalo logo tile. Composed on a fixed
// 600×480 stage (the card's 5:4 ratio) and scaled to the card's width.
const W = 600;
const H = 480;

export function SdkHomeCover() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setScale(el.clientWidth / W);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const product = { ...content("en").bags[2], unitsAdded: 1 };

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute left-0 top-0"
        style={{ width: W, height: H, transform: `scale(${scale ?? 1})`, transformOrigin: "top left", visibility: scale === null ? "hidden" : undefined }}
      >
        {/* Connector: logo tile → card (centered on the stage's midline) */}
        <div className="absolute" style={{ left: 170, top: 239.5, width: 106, height: 1, background: "rgba(0,0,0,0.12)" }} />
        <div className="absolute" style={{ left: 240, top: 238.5, width: 32, height: 3, borderRadius: 2, background: "#3b5bff" }} />
        <span className="absolute rounded-full" style={{ left: 166, top: 236.5, width: 7, height: 7, background: "#f1f1f1", boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.28)" }} />

        {/* Yalo logo tile */}
        <div
          className="absolute flex items-center justify-center bg-white"
          style={{ left: 90, top: 202, width: 76, height: 76, borderRadius: 18, boxShadow: "0 1px 2px rgba(0,0,0,0.06), 0 10px 24px -8px rgba(0,0,0,0.18)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/yalocode/yalocode_logo.svg" alt="" width={42} height={42} />
        </div>

        {/* Floating product card in a glassy frame, vertically centered */}
        <div style={{ position: "absolute", left: 276, top: 0, bottom: 0, display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 262,
              padding: 7,
              borderRadius: 26,
              background: "rgba(255,255,255,0.8)",
              boxShadow: "0 0 0 1px rgba(255,255,255,0.95), 0 0 0 6px rgba(214,222,255,0.55), 0 28px 50px -18px rgba(30,40,90,0.28)",
            }}
          >
            <Surface className="overflow-hidden bg-white ring-1 ring-black/[0.05]" style={{ borderRadius: 20, padding: 12 }}>
              <ProductCard product={product} layout="vertical" />
            </Surface>
          </div>
        </div>
      </div>
    </div>
  );
}
