"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { geistMono } from "@/lib/fonts";
import { content } from "./content";
import {
  AssistantProducts,
  AssistantText,
  ChatBody,
  ChatFooter,
  ChatHeader,
  ChatWindow,
  Icon,
  ProductConfirmation,
  QuickRepliesBar,
  TypingDots,
  UserListPhoto,
  UserText,
  UserVoice,
  useLang,
} from "./sdk-ui";

/* ---------------- Scripted conversation player ---------------- */

export type Step = {
  from: "user" | "assistant";
  node: ReactNode;
  // Quick replies shown in the modal bar while this is the latest step.
  bar?: string[];
};

const USER_DELAY = 900;
const TYPING = 1200;

// Plays a conversation step by step: user messages after a short pause,
// assistant messages after a typing indicator. `still` renders everything
// at once (for static previews).
type PlayerProps = { steps: Step[]; header: ReactNode; still?: boolean; footer?: boolean };

// Keyed by language so switching EN/ES restarts the conversation.
export function ScriptedChat(props: PlayerProps) {
  return <Player key={useLang()} {...props} />;
}

function Player({ steps, header, still = false, footer = true }: PlayerProps) {
  const [count, setCount] = useState(still ? steps.length : 0);
  const [typing, setTyping] = useState(false);
  const [run, setRun] = useState(0);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Steps are rebuilt every render; read them through a ref so the timer
  // effect only re-runs when the position actually changes.
  const stepsRef = useRef(steps);
  useEffect(() => {
    stepsRef.current = steps;
  });

  useEffect(() => {
    if (still || count >= stepsRef.current.length) {
      setTyping(false);
      return;
    }
    const next = stepsRef.current[count];
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (next.from === "assistant") {
      timers.push(setTimeout(() => setTyping(true), 350));
      timers.push(
        setTimeout(() => {
          setTyping(false);
          setCount((c) => c + 1);
        }, 350 + TYPING),
      );
    } else {
      timers.push(setTimeout(() => setCount((c) => c + 1), count === 0 ? 500 : USER_DELAY));
    }
    return () => timers.forEach(clearTimeout);
  }, [count, still, run]);

  useEffect(() => {
    if (still) return;
    const el = bodyRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [count, typing, still]);

  const shown = steps.slice(0, count);
  const bar = shown.length ? shown[shown.length - 1].bar : undefined;
  const done = count >= steps.length;

  return (
    <div className="relative h-full w-full">
      <ChatWindow>
        {header}
        <ChatBody bodyRef={bodyRef}>
          {shown.map((st, i) => (
            <div key={`${run}-${i}`}>{st.node}</div>
          ))}
          {typing && <TypingDots />}
        </ChatBody>
        {bar && <QuickRepliesBar replies={bar} />}
        {footer && <ChatFooter />}
      </ChatWindow>
      {!still && done && (
        <button
          onClick={() => {
            setCount(0);
            setRun((r) => r + 1);
          }}
          className={`absolute left-1/2 top-[76px] z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-neutral-900/85 px-3 py-1.5 text-[11px] text-white backdrop-blur transition hover:bg-neutral-900 ${geistMono.className}`}
        >
          <Icon name="replay" style={{ fontSize: 14 }} />
          Replay
        </button>
      )}
    </div>
  );
}

/* ---------------- Device frames ---------------- */

const PHONE_W = 380;
const PHONE_H = 740;

/**
 * Phone mockup, rendered at the SDK's real size (380×740) and scaled down as a
 * whole so it never overflows the screen.
 * - default: fits the viewport height (minus room for the page chrome).
 * - `fit`: fills its parent's height instead (parent must have a definite
 *   height, e.g. a single-screen layout). Below `lg` it falls back to default.
 */
export function PhoneFrame({ children, label, fit = false }: { children: ReactNode; label?: string; fit?: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const lg = window.matchMedia("(min-width: 1024px)");
    const measure = () => {
      const avail = fit && lg.matches ? box.clientHeight : window.innerHeight - 200;
      const widthCap = (window.innerWidth - 32) / PHONE_W;
      // In fit mode the layout must never scroll, so allow a smaller floor.
      setScale(Math.max(fit && lg.matches ? 0.3 : 0.45, Math.min(1, avail / PHONE_H, widthCap)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [fit]);

  const s = scale ?? 1;
  return (
    <div className={`flex flex-col items-center gap-3 ${fit ? "h-full min-h-0 w-full" : ""}`}>
      <div ref={boxRef} className={`flex w-full justify-center ${fit ? "min-h-0 flex-1" : ""}`}>
        <div style={{ width: PHONE_W * s, height: PHONE_H * s, visibility: scale === null ? "hidden" : undefined }}>
          <div
            style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${s})`, transformOrigin: "top left" }}
            className="overflow-hidden rounded-[2.4rem] bg-white p-1.5 ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-16px_rgba(0,0,0,0.16)]"
          >
            <div className="h-full w-full overflow-hidden rounded-[2rem]">{children}</div>
          </div>
        </div>
      </div>
      {label && <p className="shrink-0 text-[13px] text-neutral-500">{label}</p>}
    </div>
  );
}

// Desktop browser with a fake department-store product page and the SDK
// mounted as a floating popup (the docs' "floating popup pattern").
export function BrowserFrame({ children }: { children: ReactNode }) {
  const c = content(useLang()).product;
  return (
    <div className="overflow-hidden rounded-[18px] bg-white ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-16px_rgba(0,0,0,0.16)]">
      <div className="flex items-center gap-3 border-b border-black/[0.05] bg-[#fafafa] px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className={`mx-auto rounded-full bg-white px-4 py-1 text-[11px] text-neutral-500 ring-1 ring-black/[0.06] ${geistMono.className}`}>
          maison.example/bags/valentina-tote
        </div>
      </div>
      <div className="relative h-[720px] overflow-hidden">
        {/* Store page */}
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-black/[0.06] px-8 py-4">
            <span className="font-serif text-xl tracking-[0.2em]">MAISON</span>
            <span className="hidden gap-6 text-[13px] text-neutral-500 md:flex">
              <span>{useLang() === "en" ? "Women" : "Mujer"}</span>
              <span>{useLang() === "en" ? "Men" : "Hombre"}</span>
              <span>{useLang() === "en" ? "Bags" : "Bolsas"}</span>
              <span>{useLang() === "en" ? "Home" : "Hogar"}</span>
            </span>
          </div>
          <div className="grid flex-1 grid-cols-1 gap-8 p-8 md:grid-cols-[1.1fr_1fr]">
            <div className="hidden rounded-xl md:block" style={{ background: "radial-gradient(circle at 45% 40%, #e3b98a 0%, #b9824f 45%, #6e4524 100%)" }} />
            <div className="hidden flex-col gap-4 pt-6 md:flex">
              <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-400">Maison Atelier</p>
              <h3 className="font-serif text-3xl">{c.pageName}</h3>
              <p className="text-lg">{c.pagePrice}</p>
              <div className="flex gap-2">
                {["#b9824f", "#2a2a2a", "#7a7f4c"].map((col) => (
                  <span key={col} className="size-6 rounded-full ring-1 ring-black/10 ring-offset-2" style={{ background: col }} />
                ))}
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-neutral-500">{c.pageDesc}</p>
              <span className="mt-2 w-fit rounded-full bg-neutral-900 px-6 py-3 text-sm text-white">{c.addToBag}</span>
            </div>
          </div>
        </div>
        {/* SDK popup + FAB */}
        <div className="absolute bottom-5 right-5 flex flex-col items-end gap-3">
          <div className="h-[560px] w-[370px] max-w-[calc(100vw-4rem)] overflow-hidden rounded-[12px] shadow-[0_20px_50px_-10px_rgba(0,0,0,0.35)]">{children}</div>
          <span className="flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-sm text-white shadow-lg">
            <Icon name="chat_bubble" style={{ fontSize: 18 }} />
            {c.chatWithUs}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- The three use cases ---------------- */

export function usePhotoOrderSteps(): Step[] {
  const c = content(useLang());
  return [
    { from: "user", node: <UserListPhoto title={c.photo.listTitle} items={c.photo.listItems} /> },
    { from: "assistant", node: <AssistantProducts text={c.photo.read} products={c.groceries} /> },
    { from: "user", node: <UserText text={c.photo.addAll} /> },
    { from: "assistant", node: <ProductConfirmation title={c.photo.confirmTitle} body={c.photo.confirmBody} button={c.photo.confirmButton} footer={c.photo.goToCart} /> },
    { from: "assistant", node: <AssistantText text={c.photo.done} feedback /> },
  ];
}

export function useVoiceOrderSteps(): Step[] {
  const c = content(useLang());
  return [
    { from: "user", node: <UserVoice seconds={11} /> },
    { from: "assistant", node: <AssistantText header={c.voice.heard} text={c.voice.transcript} /> },
    { from: "assistant", node: <AssistantProducts text={c.voice.matched} products={c.voiceOrder} /> },
    { from: "assistant", node: <AssistantText text={c.voice.anythingElse} />, bar: c.voice.replies },
    { from: "user", node: <UserText text={c.voice.thatsAll} /> },
    { from: "assistant", node: <ProductConfirmation title={c.photo.confirmTitle} body={c.voice.confirmBody} button={c.photo.confirmButton} footer={c.photo.goToCart} /> },
  ];
}

export function useProductQuestionSteps(): Step[] {
  const c = content(useLang());
  return [
    { from: "assistant", node: <AssistantText text={c.product.opener} />, bar: c.product.replies },
    { from: "user", node: <UserText text={c.product.colors} /> },
    { from: "assistant", node: <AssistantProducts text={c.product.colorsAnswer} products={c.bags} direction="horizontal" /> },
    { from: "user", node: <UserText text={c.product.askStore} /> },
    {
      from: "assistant",
      node: <AssistantText text={c.product.storeAnswer} buttons={[{ text: c.product.hold }, { text: c.product.directions, type: "link" }]} feedback />,
    },
  ];
}

export function ShopHeader() {
  const c = content(useLang());
  return <ChatHeader title={c.shop} avatarTone="warm" />;
}

export function StoreHeader() {
  return <ChatHeader title="Maison" avatarTone="dark" />;
}
