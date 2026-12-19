"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { dmSans, inter } from "@/lib/fonts";
import { MAISON_VARS } from "./maison-theme";
import { PIPA_VARS } from "./pipa-theme";
import { AssistantText, ChatBody, ChatFooter, ChatHeader, ChatWindow, ProductCard, UserText, useLang, WelcomeVertical, type Product } from "./sdk-ui";
import { content } from "./content";
import { ScriptedChat, ShopHeader, usePhotoOrderSteps, useVoiceOrderSteps, type Step } from "./use-cases";
import sdk from "./sdk.module.css";
import s from "./hero-explorations.module.css";

// Hero explorations for the Yalo Chat SDK case study (playground only).
// Each variant is laid out at the hero's real size (1152×648) and scaled
// down as one piece on smaller screens, like an image.

const W = 1152;
const H = 648;

// `w`×`h` is the design size; `gradient={false}` keeps the page's gray card instead.
function HeroStage({ children, label, w = W, h = H, gradient = true, vars = PIPA_VARS, tag }: { children: ReactNode; label: string; w?: number; h?: number; gradient?: boolean; vars?: Record<string, string>; tag?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} role="img" aria-label={label} className="relative w-full overflow-hidden rounded-2xl" style={{ aspectRatio: `${w} / ${h}`, background: gradient ? undefined : "#F3F2EF" }}>
      {/* SDK icons (close, check…) use Material Symbols, loaded by the host page. */}
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
      />
      {gradient && <Image src="/images/yalo-sdk/gradient-bg.png" alt="" fill sizes="(min-width: 1200px) 1152px, 100vw" className="object-cover" />}
      {/* Decorative: a picture of the product, not something to interact with. */}
      <div
        aria-hidden
        inert
        className={`${dmSans.variable} ${inter.variable} absolute left-0 top-0`}
        style={{ ...vars, width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left" }}
      >
        {children}
      </div>
      {/* Context tag, outside the scaled stage so it keeps a readable size. */}
      {tag && (
        <span className={`${s.tag} absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-medium text-neutral-700`}>
          {tag}
        </span>
      )}
    </div>
  );
}

/* ---------------- v1: a conversation in a glass frame ---------------- */

const TYPED = "Yes, same as last time please";

function TypingPlaceholder() {
  const [n, setN] = useState(0);
  useEffect(() => {
    // Type, hold, clear, repeat.
    const t = setTimeout(() => setN((v) => (v > TYPED.length + 24 ? 0 : v + 1)), n === 0 ? 900 : 70);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <span className="text-[17px] text-neutral-800">
      {TYPED.slice(0, Math.min(n, TYPED.length))}
      <span className={s.caret} />
    </span>
  );
}

// Hero-only welcome tweaks: filled chips, a 15% larger orb, more air above the chips.
const FILLED_CHIPS = {
  "--yalo-chat-welcome-image-width": "3.45rem",
  "--welcome-chips-offset": "1.25rem",
  "--yalo-chat-quick-replies-chip-background": "#286044",
  "--yalo-chat-quick-replies-chip-color": "#FFFCF8",
  "--yalo-chat-quick-replies-chip-hover-background": "#1F4D36",
} as CSSProperties;

// `cover` lays the same scene out at 5:4 for the Home card.
export function HeroConversation({ cover = false }: { cover?: boolean }) {
  const c = content(useLang());
  const sw = cover ? 810 : W; // same height, so the phone keeps its size
  const pill = cover ? 360 : 420;
  // Center the phone + composer as one group (the pill sticks out past the
  // phone's right edge, so shift both left by half the overhang).
  const shift = (6 + pill - 452 / 2) / 2;
  return (
    <HeroStage label="Yalo Chat SDK: the PIPA store assistant greets a store owner with quick replies" w={sw} h={H}>
      {/* Glass bezel around a real SDK chat window, cut off by the hero's edge. */}
      <div className={`${s.fadeBottom} absolute`} style={{ left: (sw - 452) / 2 - shift, top: 56, width: 452, height: 680 }}>
        <div className={`${s.glass} relative h-full`} style={{ borderRadius: 40, padding: 10 }}>
          <div className="h-full overflow-hidden bg-white" style={{ borderRadius: 31 }}>
            {/* Welcome state with filled quick replies: the first thing a store owner sees. */}
            <ChatWindow style={FILLED_CHIPS}>
              {/* No header avatar: the orb lives only in the welcome message. */}
              <ChatHeader title={c.shop} avatar={false} />
              <ChatBody>
                {/* Bottom padding lifts the centered welcome clear of the fade and the composer. */}
                <div className="flex flex-1 flex-col" style={{ paddingBottom: 200 }}>
                  <WelcomeVertical text={c.welcome.text} replies={c.welcome.replies} tone="pipa" />
                </div>
              </ChatBody>
            </ChatWindow>
          </div>
        </div>
      </div>

      {/* Floating glass message input. */}
      <div className={`${s.glass} ${s.glassLight} absolute flex items-center gap-3 rounded-full`} style={{ bottom: 40, left: sw / 2 + 6 - shift, width: pill, padding: "10px 10px 10px 24px" }}>
        <span className="min-w-0 flex-1 truncate">
          <TypingPlaceholder />
        </span>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full text-white" style={{ background: "#286044" }}>
          <ArrowUp className="size-5" strokeWidth={2.25} />
        </span>
      </div>
    </HeroStage>
  );
}

/* ---------------- Web: Maison product page with the floating chat ---------------- */

const SERIF = "'Cormorant Garamond', 'Times New Roman', Georgia, serif";

// A simple drawn tote stands in for the product photo.
function ToteIllustration() {
  return (
    <svg viewBox="0 0 240 240" className="h-[62%] w-auto" aria-hidden>
      <path d="M86 92 C86 46 154 46 154 92" fill="none" stroke="#8a5a32" strokeWidth="7" strokeLinecap="round" />
      <path d="M70 92 H170 L186 206 H54 Z" fill="#b9824f" />
      <path d="M70 92 H170 L174 120 H66 Z" fill="#a8723f" />
      <rect x="112" y="128" width="16" height="9" rx="2" fill="#d9b98a" />
    </svg>
  );
}

// The Maison conversation, shared by the wide and the 7:8 web scenes.
function MaisonChat() {
  return (
    <ChatWindow>
      <ChatHeader title="Maison Assistant" avatarTone="maison" watermark={false} />
      <ChatBody>
        <div className="mt-auto flex flex-col px-2.5" style={{ gap: 14 }}>
          <AssistantText text="Hi! How can I help you today?" />
          <UserText text="Does it fit a 14-inch laptop?" />
          <AssistantText
            text="Yes. The **Valentina tote** fits a 14” laptop in its padded sleeve, with room for a tablet. Want to see the other colors?"
            replies={["What colors does it come in?", "Is it available in store?"]}
          />
        </div>
      </ChatBody>
      <ChatFooter hideAttachment hideVoice />
      {/* The store's own page action, docked under the composer (not part of the SDK). */}
      <div className="shrink-0 px-4 pb-4" style={{ background: "#F7F6F3" }}>
        <span className="block bg-[#141414] py-3.5 text-center text-[12px] uppercase tracking-[0.18em] text-white">Add to bag</span>
      </div>
    </ChatWindow>
  );
}

export function WebProductQuestion() {
  return (
    <HeroStage label="Yalo Chat SDK on the web: a shopper asks about a leather tote in a floating chat on a department store product page" gradient={false} vars={MAISON_VARS}>
      {/* Product page, cut off by the card's bottom edge. */}
      <div className="absolute overflow-hidden bg-white" style={{ left: 48, top: 48, width: 820, height: 640, borderRadius: 14, boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 18px 40px -18px rgba(0,0,0,0.12)", fontFamily: "var(--font-inter)" }}>
        <div className="flex items-center justify-between border-b border-black/[0.06] px-8 py-5">
          <span style={{ fontFamily: SERIF, fontSize: 22, letterSpacing: "0.28em" }}>MAISON</span>
          <span className="flex gap-7 text-[13px] text-neutral-500">
            <span>Women</span>
            <span>Men</span>
            <span className="text-neutral-900">Bags</span>
            <span>Home</span>
          </span>
        </div>
        <div className="flex gap-10 p-8">
          <div className="flex items-center justify-center" style={{ width: 330, height: 440, background: "#F3EEE7", borderRadius: 6 }}>
            <ToteIllustration />
          </div>
          <div className="flex flex-col gap-4 pt-4" style={{ width: 270 }}>
            <p className="text-[11px] uppercase tracking-[0.22em] text-neutral-400">Maison Atelier</p>
            <h3 style={{ fontFamily: SERIF, fontSize: 34, lineHeight: 1.1 }}>Valentina leather tote</h3>
            <p className="text-lg">$289.00</p>
            <div className="flex gap-2.5">
              {["#b9824f", "#2a2a2a", "#7a7f4c"].map((col, i) => (
                <span key={col} className={`size-6 rounded-full ring-offset-2 ${i === 0 ? "ring-1 ring-neutral-900" : "ring-1 ring-black/10"}`} style={{ background: col }} />
              ))}
            </div>
            <p className="text-[13px] leading-relaxed text-neutral-500">Full-grain leather tote with an interior zip pocket and magnetic closure.</p>
            <span className="mt-3 bg-neutral-900 py-3.5 text-center text-[12px] uppercase tracking-[0.18em] text-white">Add to bag</span>
            <span className="text-center text-[12px] text-neutral-500 underline underline-offset-4">Contact an advisor</span>
          </div>
        </div>
      </div>

      {/* The SDK as a floating popup over the page. */}
      <div className="absolute overflow-hidden" style={{ right: 40, top: 40, width: 380, height: 568, borderRadius: 12, boxShadow: "0 30px 60px -18px rgba(0,0,0,0.30), 0 0 0 1px rgba(0,0,0,0.04)" }}>
        <MaisonChat />
      </div>
    </HeroStage>
  );
}

// 7:8 version for the gallery pair: just the floating assistant window.
function WebProductCard({ tag }: { tag?: string }) {
  return (
    <HeroStage label="Yalo Chat SDK on the web: a shopper asks about a leather tote in Maison's floating assistant" w={560} h={640} gradient={false} vars={MAISON_VARS} tag={tag}>
      <div className="absolute overflow-hidden" style={{ left: (560 - 352) / 2, top: 52, width: 352, height: 572, borderRadius: 12, boxShadow: "0 30px 60px -18px rgba(0,0,0,0.30), 0 0 0 1px rgba(0,0,0,0.04)" }}>
        <MaisonChat />
      </div>
    </HeroStage>
  );
}

export function PhotoAndWebPair() {
  const photo = usePhotoOrderSteps();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <UseCasePhone label="B2B, mobile. Yalo Chat SDK: a store owner orders from a photo of their handwritten list" steps={photo} tag="B2B · Mobile" />
      <div className="flex flex-col gap-3">
        <WebProductCard tag="B2C · Web" />
        <a
          href="https://www.elpalaciodehierro.com/lg-pantalla-65-pulgadas-plana-oled-4k-webos-oled65c6psa-45395463.html?cid=112001"
          target="_blank"
          rel="noopener noreferrer"
          className="group self-end inline-flex items-center gap-1.5 text-sm text-foreground underline-offset-4 hover:underline"
        >
          Live experience in Palacio de Hierro
          <span className="text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
        </a>
      </div>
    </div>
  );
}

/* ---------------- Use case pair: minimal black phones on gray ---------------- */

const PW = 560;
const PH = 640; // 7:8, the gallery pair's shape

function UseCasePhone({ label, steps, tag }: { label: string; steps: Step[]; tag?: string }) {
  return (
    <HeroStage label={label} w={PW} h={PH} gradient={false} tag={tag}>
      {/* Thin black bezel, cut off by the card's bottom edge. */}
      <div className="absolute" style={{ left: (PW - 352) / 2, top: 64, width: 352, height: 720, borderRadius: 48, padding: 7, background: "#111" }}>
        <div className="h-full overflow-hidden bg-white" style={{ borderRadius: 41 }}>
          <ScriptedChat still footer={false} steps={steps} header={<ShopHeader />} />
        </div>
      </div>
    </HeroStage>
  );
}

export function UseCasePair() {
  const photo = usePhotoOrderSteps();
  const voice = useVoiceOrderSteps();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <UseCasePhone label="Yalo Chat SDK: a store owner orders from a photo of their handwritten list" steps={photo} />
      <UseCasePhone label="Yalo Chat SDK: a store owner orders with a voice note" steps={voice} />
    </div>
  );
}

/* ---------------- v2: three product lists, products rotating ---------------- */

const g = (a: string, b: string) => `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
const POOL: Product[] = [
  { name: "Oatmeal chocolate chip cookies", price: 18.9, salePrice: 16.9, subunits: 12, unitName: "box", subunitName: "piece", unitsAdded: 2, image: g("#f4dcb3", "#d9a86c") },
  { name: "Cola soda 20 oz", price: 21.5, subunits: 24, unitName: "case", subunitName: "bottle", unitsAdded: 3, image: g("#e85d4a", "#a3241a") },
  { name: "Sea salt potato chips", price: 13.75, subunits: 10, unitName: "box", subunitName: "bag", unitsAdded: 1, image: g("#ffe08a", "#f2b33d") },
  { name: "Still water 1 L", price: 10.8, subunits: 12, unitName: "pack", subunitName: "bottle", unitsAdded: 2, image: g("#d6ecfa", "#8cc4ec") },
  { name: "Orange juice 1 L", price: 14.2, salePrice: 12.5, subunits: 6, unitName: "pack", subunitName: "carton", unitsAdded: 1, image: g("#ffd07a", "#ff9a3c") },
  { name: "Whole milk 1 L", price: 16.4, subunits: 12, unitName: "case", subunitName: "carton", unitsAdded: 1, image: g("#ffffff", "#dfe6ee") },
  { name: "Ground coffee 340 g", price: 9.9, unitName: "bag", unitsAdded: 2, image: g("#a87b5a", "#4a2f1f") },
  { name: "Long grain rice 1 kg", price: 2.4, subunits: 10, unitName: "bundle", subunitName: "bag", unitsAdded: 3, image: g("#f5f1e6", "#d8cfb5") },
  { name: "Black beans 900 g", price: 3.1, salePrice: 2.6, unitName: "bag", unitsAdded: 4, image: g("#6b5b6e", "#2c2230") },
  { name: "Strawberry yogurt", price: 7.5, subunits: 8, unitName: "pack", subunitName: "cup", unitsAdded: 1, image: g("#ffd1dc", "#f37a9b") },
  { name: "Corn tortillas", price: 1.8, unitName: "pack", unitsAdded: 5, image: g("#fff1c4", "#e9c46a") },
  { name: "Dish soap 750 ml", price: 3.9, salePrice: 3.2, unitName: "bottle", unitsAdded: 2, image: g("#c9f2d8", "#4cc38a") },
];

const COLS = 3;
const PER_COL = 3;
const OFFSETS = [72, 24, 120]; // staggered columns

export function HeroProductLists() {
  // Start with the first 9 products; every couple of seconds one slot gets
  // a product that isn't on screen yet.
  const [slots, setSlots] = useState<number[]>(() => Array.from({ length: COLS * PER_COL }, (_, i) => i));
  const tick = useRef(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      tick.current += 1;
      setSlots((cur) => {
        const col = tick.current % COLS;
        const slot = col * PER_COL + ((tick.current * 7) % PER_COL);
        const free = POOL.map((_, i) => i).filter((i) => !cur.includes(i));
        const next = [...cur];
        next[slot] = free[tick.current % free.length];
        return next;
      });
    }, 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <HeroStage label="Yalo Chat SDK product lists">
      <div className={`${s.fadeBottom} absolute inset-0 flex justify-center gap-6`}>
        {Array.from({ length: COLS }, (_, c) => (
          <div key={c} className={`${s.glass} relative h-fit`} style={{ width: 336, borderRadius: 28, padding: 10, marginTop: OFFSETS[c] }}>
            <div className={`${sdk.productList} ${sdk.productListVertical}`} style={{ gap: 10 }}>
              {slots.slice(c * PER_COL, c * PER_COL + PER_COL).map((pi) => (
                <div key={POOL[pi].name} className={`${sdk.productItem} ${s.swapIn}`} style={{ borderRadius: 20 }}>
                  <ProductCard product={POOL[pi]} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </HeroStage>
  );
}
