"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { geistMono } from "@/lib/fonts";
import { content } from "./content";
import {
  AssistantProducts,
  AssistantText,
  ChatBody,
  ChatFooter,
  ChatWindow,
  ProductConfirmation,
  QuickRepliesBar,
  UserListPhoto,
  UserText,
  UserVoice,
  useLang,
} from "./sdk-ui";
import { ShopHeader } from "./use-cases";

// Scrollytelling for the ordering flow: the phone stays pinned while the
// narrative scrolls; each chapter adds its messages to the conversation
// and spotlights the component doing the work (name + key tokens), with
// earlier messages dimmed. A channel switch (photo · voice · text) swaps
// only how the order comes in — everything after it is the same system.

type Channel = "photo" | "voice" | "text";

type Chapter = {
  kicker: string;
  title: string;
  body: string;
  component: string;
  tokens: string[];
  messages: ReactNode[];
  bar?: string[];
};

function useChapters(channel: Channel): Chapter[] {
  const c = content(useLang());

  const intake: Record<Channel, Chapter[]> = {
    photo: [
      {
        kicker: "Input",
        title: "Start from what they already do",
        body: "Store owners already write their restock list on paper. Instead of searching a catalog, they snap a photo of it, the same gesture they'd use on WhatsApp.",
        component: "image-message",
        tokens: ["--yalo-chat-image-border-radius", "--yalo-chat-user-message-background"],
        messages: [<UserListPhoto key="p" title={c.photo.listTitle} items={c.photo.listItems} />],
      },
      {
        kicker: "Understanding",
        title: "From a handwritten list to real products",
        body: "The agent reads the list and maps every line to a product in the catalog, with the quantities already filled in. Nothing to retype.",
        component: "product-message · vertical",
        tokens: ["--yalo-chat-product-message-card-border-color", "--yalo-chat-product-message-gap"],
        messages: [<AssistantProducts key="a" text={c.photo.read} products={c.groceries} />],
      },
    ],
    voice: [
      {
        kicker: "Input",
        title: "Order the way you'd ask a supplier",
        body: "No typing on a small screen: the store owner records a voice note, just like they would for their usual distributor.",
        component: "voice-message",
        tokens: ["--yalo-chat-waveform-color", "--yalo-chat-play-button-color"],
        messages: [<UserVoice key="v" seconds={11} />],
      },
      {
        kicker: "Understanding",
        title: "Show what was understood",
        body: "Before acting, the agent plays back the transcript, so mistakes are caught here and not at delivery. Then it matches it to products with quantities filled in.",
        component: "assistant-message · header",
        tokens: ["--yalo-chat-message-header-font-weight", "--yalo-chat-assistant-message-color"],
        messages: [
          <AssistantText key="t" header={c.voice.heard} text={c.voice.transcript} />,
          <AssistantProducts key="a" text={c.voice.matched} products={c.voiceOrder} />,
        ],
      },
    ],
    text: [
      {
        kicker: "Input",
        title: "Or just write it down",
        body: "Plain text works too: abbreviations, brand nicknames and all. The input stays as simple as any messaging app.",
        component: "chat-footer · user-message",
        tokens: ["--yalo-chat-input-border-radius", "--yalo-chat-send-btn-background"],
        messages: [<UserText key="u" text={c.text.order} />],
      },
      {
        kicker: "Understanding",
        title: "Turn a message into an order",
        body: "The agent matches each item to the catalog and returns it as interactive product cards, quantities already set.",
        component: "product-message · vertical",
        tokens: ["--yalo-chat-product-message-card-border-color", "--yalo-chat-product-message-gap"],
        messages: [<AssistantProducts key="a" text={c.text.matched} products={c.voiceOrder} />],
      },
    ],
  };

  const shared: Chapter[] = [
    {
      kicker: "Control",
      title: "Adjust without typing",
      body: "Steppers for boxes and loose units, prices with promotions and per-unit cost, and a cart button that tracks its own state: Add → In the cart → Update.",
      component: "product-card · numeric-input · price",
      tokens: ["--yalo-chat-numeric-border-color", "--yalo-chat-product-price-sale-color", "--yalo-chat-product-card-button-background-clicked"],
      messages: [],
    },
    {
      kicker: "Guidance",
      title: "Suggest, don't interrogate",
      body: "Quick replies offer the likely next answers, so finishing the order is a tap. Typing is always still there.",
      component: "chat-quick-replies · modal",
      tokens: ["--yalo-chat-quick-replies-chip-border-color", "--yalo-chat-quick-replies-chip-border-radius"],
      messages: [<AssistantText key="q" text={c.voice.anythingElse} />],
      bar: c.voice.replies,
    },
    {
      kicker: "Commit",
      title: "One clear moment to confirm",
      body: "A single summary and one action. Once confirmed it turns green and reveals a shortcut to the cart, so there's no ambiguity about whether the order went through.",
      component: "product-confirmation-message",
      tokens: ["--yalo-chat-product-confirmation-button-background", "--yalo-chat-product-confirmation-button-background-clicked"],
      messages: [
        <UserText key="u" text={c.voice.thatsAll} />,
        <ProductConfirmation key="c" title={c.photo.confirmTitle} body={channel === "photo" ? c.photo.confirmBody : c.voice.confirmBody} button={c.photo.confirmButton} footer={c.photo.goToCart} clicked />,
      ],
    },
    {
      kicker: "Close the loop",
      title: "Confirm, then listen",
      body: "Delivery details close the conversation, and a lightweight thumbs up or down tells the team how the agent did.",
      component: "assistant-message · feedback",
      tokens: ["--yalo-chat-feedback-button-color", "--yalo-chat-feedback-button-selected-color"],
      messages: [<AssistantText key="d" text={c.photo.done} feedback />],
    },
  ];

  return [...intake[channel], ...shared];
}

export function OrderingStory() {
  const [channel, setChannel] = useState<Channel>("photo");
  return <StoryInner key={`${channel}-${useLang()}`} channel={channel} setChannel={setChannel} />;
}

function StoryInner({ channel, setChannel }: { channel: Channel; setChannel: (c: Channel) => void }) {
  const chapters = useChapters(channel);
  const [active, setActive] = useState(0);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const msgRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Active chapter = the one crossing the middle of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      // On small screens the pinned phone covers the top of the viewport,
      // so read the chapter crossing the lower part instead of the middle.
      { rootMargin: window.innerWidth < 1024 ? "-75% 0px -15% 0px" : "-45% 0px -45% 0px" },
    );
    sectionRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // Flatten messages, remembering which chapter introduced each one.
  const flat = chapters.flatMap((ch, ci) => ch.messages.map((m) => ({ node: m, chapter: ci })));
  const visible = flat.filter((m) => m.chapter <= active);
  const bar = [...chapters.slice(0, active + 1)].reverse().find((ch) => ch.bar)?.bar;
  // "Control" has no new messages — it spotlights the product list again.
  const spotlightChapter = chapters[active].messages.length ? active : 1;
  const spotlightIdx = visible.findIndex((m) => m.chapter === spotlightChapter);

  // Bring the spotlighted message into view inside the phone.
  useEffect(() => {
    const el = msgRefs.current[spotlightIdx];
    const body = bodyRef.current;
    if (el && body) body.scrollTo({ top: Math.max(0, el.offsetTop - body.offsetTop - 12), behavior: "smooth" });
  }, [active, spotlightIdx]);

  const ch = chapters[active];

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_440px]">
      {/* Narrative */}
      <div className="order-2 lg:order-1">
        {chapters.map((c, i) => (
          <section
            key={c.title}
            ref={(el) => {
              sectionRefs.current[i] = el;
            }}
            data-index={i}
            className="flex min-h-[70vh] flex-col justify-center py-10 first:pt-0 lg:min-h-[85vh]"
          >
            <div className={`max-w-md transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-30"}`}>
              <p className={`text-[12px] text-neutral-400 ${geistMono.className}`}>
                {String(i + 1).padStart(2, "0")} · {c.kicker}
              </p>
              <h3 className="mt-2 text-2xl font-bold leading-snug tracking-[-0.02em] md:text-[28px]">{c.title}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-neutral-500">{c.body}</p>
              <div className={`mt-5 flex flex-wrap gap-1.5 text-[11px] ${geistMono.className}`}>
                <span className="rounded-full bg-[#2207f1]/[0.08] px-2.5 py-1 text-[#2207f1]">{c.component}</span>
                {c.tokens.map((t) => (
                  <span key={t} className="rounded-full bg-[#f2f2f3] px-2.5 py-1 text-neutral-600">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </section>
        ))}
        <div className="h-[30vh]" />
      </div>

      {/* Pinned phone */}
      <div className="sticky top-0 z-10 order-1 self-start lg:top-8 lg:order-2">
        <div className="flex flex-col items-center gap-3 bg-white/90 pb-3 pt-2 backdrop-blur lg:rounded-[24px] lg:bg-[#f6f6f7] lg:p-6 lg:backdrop-blur-none">
          <div className="inline-flex rounded-full bg-black/[0.05] p-1">
            {(["photo", "voice", "text"] as Channel[]).map((k) => (
              <button
                key={k}
                onClick={() => setChannel(k)}
                className={`rounded-full px-3.5 py-1 text-[13px] capitalize transition-colors ${channel === k ? "bg-white font-medium text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
              >
                {k}
              </button>
            ))}
          </div>
          <div className="h-[46vh] w-[380px] max-w-full overflow-hidden rounded-[2.4rem] bg-white p-1.5 ring-1 ring-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-16px_rgba(0,0,0,0.16)] lg:h-[min(720px,calc(100vh-12rem))]">
            <div className="h-full w-full overflow-hidden rounded-[2rem]">
              <ChatWindow>
                <ShopHeader />
                <ChatBody bodyRef={bodyRef}>
                  {visible.map((m, i) => {
                    const on = m.chapter === spotlightChapter;
                    return (
                      <div
                        key={i}
                        ref={(el) => {
                          msgRefs.current[i] = el;
                        }}
                        className={`relative mx-1 rounded-xl transition-all duration-500 ${on ? "opacity-100 outline-dashed outline-[1.5px] outline-offset-2 outline-[#2207f1]/60" : "opacity-40"}`}
                      >
                        {m.node}
                      </div>
                    );
                  })}
                </ChatBody>
                {bar && (
                  <div className={`transition-all duration-500 ${active === chapters.findIndex((c) => c.bar) ? "outline-dashed outline-[1.5px] -outline-offset-4 outline-[#2207f1]/60" : ""}`}>
                    <QuickRepliesBar replies={bar} />
                  </div>
                )}
                <ChatFooter />
              </ChatWindow>
            </div>
          </div>
          <p className={`text-[11px] text-neutral-500 ${geistMono.className}`}>
            <span className="text-[#2207f1]">●</span> {ch.component}
          </p>
        </div>
      </div>
    </div>
  );
}
