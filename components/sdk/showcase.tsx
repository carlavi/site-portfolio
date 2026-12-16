"use client";

import { createContext, useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BadgeCheck,
  BookOpen,
  Calculator,
  Camera,
  GalleryHorizontal,
  Hand,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Loader,
  MessagesSquare,
  Mic,
  Package,
  Palette,
  PanelTop,
  RectangleHorizontal,
  Reply,
  Settings2,
  ShoppingBag,
  Tag,
  TextCursorInput,
  ThumbsUp,
  type LucideIcon,
} from "lucide-react";
import { geistMono } from "@/lib/fonts";
import { content } from "./content";
import {
  AssistantImage,
  AssistantProducts,
  AssistantText,
  AssistantVideo,
  ChatBody,
  ChatFooter,
  ChatHeader,
  ChatWindow,
  Feedback,
  InlineChips,
  LangProvider,
  NumericInput,
  Price,
  ProductCard,
  ProductConfirmation,
  QuickRepliesBar,
  Spinner,
  Surface,
  TypingDots,
  UserAttachment,
  UserText,
  UserVoice,
  WelcomeVertical,
  useLang,
  type Lang,
} from "./sdk-ui";
import { OrderingStory } from "./story";
import {
  BrowserFrame,
  PhoneFrame,
  ScriptedChat,
  ShopHeader,
  StoreHeader,
  usePhotoOrderSteps,
  useProductQuestionSteps,
  useVoiceOrderSteps,
} from "./use-cases";

// shadcn-docs-style showcase of Yalo's Chat SDK: sidebar navigation,
// live previews first, tokens second. Showcase UI in English; the chat
// examples default to English with a Spanish switch. Hidden page.

/* ================= Theme presets & editor ================= */

const PRESETS: Record<string, { label: string; vars: Record<string, string> }> = {
  default: { label: "SDK default", vars: {} },
  docs: {
    // web-sdk/doc/theming.md → "Full theming example", verbatim.
    label: "Docs example",
    vars: {
      "--yalo-chat-send-btn-background": "#6200ee",
      "--yalo-chat-send-btn-color": "#ffffff",
      "--yalo-chat-header-background": "#6200ee",
      "--yalo-chat-header-color": "#ffffff",
      "--yalo-chat-close-btn-color": "#ffffff",
      "--yalo-chat-font": "var(--font-inter), 'Inter', sans-serif",
      "--yalo-chat-input-font-size": "14px",
      "--yalo-chat-corner-radius": "16px",
      "--yalo-chat-input-border-radius": "8px",
      "--yalo-chat-spinner-color": "#6200ee",
      "--yalo-chat-dot-color": "#6200ee",
      "--yalo-chat-waveform-color": "#6200ee",
    },
  },
};

const FONTS: [string, string, string][] = [
  ["system", "System", "sans-serif"],
  ["inter", "Inter", "var(--font-inter), 'Inter', sans-serif"],
  ["satoshi", "Satoshi", "var(--font-satoshi), sans-serif"],
  ["serif", "Serif", "Georgia, 'Times New Roman', serif"],
  ["mono", "Mono", "var(--font-geist-mono), monospace"],
];

const SWATCHES = ["#2207f1", "#6200ee", "#0E3B2E", "#E4572E", "#111111", "#0B7A75"];

type Custom = { brand?: string; headerStyle?: "light" | "brand"; font?: string; radius?: "sharp" | "default" | "round" };

function buildVars(preset: string, c: Custom): Record<string, string> {
  const v: Record<string, string> = { ...PRESETS[preset].vars };
  if (c.brand) {
    const b = c.brand;
    Object.assign(v, {
      "--yalo-chat-send-btn-background": b,
      "--yalo-chat-dot-color": b,
      "--yalo-chat-spinner-color": b,
      "--yalo-chat-waveform-color": b,
      "--yalo-chat-link-button-color": b,
      "--yalo-chat-product-message-expand-color": b,
      "--yalo-chat-user-message-background": `color-mix(in srgb, ${b} 9%, white)`,
      "--yalo-chat-buttons-selected-background": b,
      "--yalo-chat-buttons-selected-color": "#ffffff",
      "--yalo-chat-numeric-button-hover-background": `color-mix(in srgb, ${b} 10%, transparent)`,
    });
  }
  if (c.headerStyle === "brand") {
    const b = c.brand ?? v["--yalo-chat-send-btn-background"] ?? "#2207f1";
    Object.assign(v, {
      "--yalo-chat-header-background": b,
      "--yalo-chat-header-color": "#ffffff",
      "--yalo-chat-close-btn-color": "#ffffff",
      "--yalo-chat-header-watermark-color": "rgba(255,255,255,0.72)",
    });
  } else if (c.headerStyle === "light") {
    for (const k of ["--yalo-chat-header-background", "--yalo-chat-header-color", "--yalo-chat-close-btn-color", "--yalo-chat-header-watermark-color"]) delete v[k];
  }
  if (c.font) v["--yalo-chat-font"] = FONTS.find((f) => f[0] === c.font)![2];
  if (c.radius === "sharp")
    Object.assign(v, {
      "--yalo-chat-corner-radius": "4px",
      "--yalo-chat-user-message-border-radius": "6px 6px 2px 6px",
      "--yalo-chat-input-border-radius": "6px",
      "--yalo-chat-product-message-card-radius": "6px",
      "--yalo-chat-quick-replies-chip-border-radius": "6px",
      "--yalo-chat-buttons-border-radius": "4px",
      "--yalo-chat-product-card-button-border-radius": "4px",
      "--yalo-chat-product-confirmation-button-border-radius": "4px",
    });
  if (c.radius === "round")
    Object.assign(v, {
      "--yalo-chat-corner-radius": "24px",
      "--yalo-chat-user-message-border-radius": "22px 22px 6px 22px",
      "--yalo-chat-product-message-card-radius": "22px",
      "--yalo-chat-buttons-border-radius": "999px",
      "--yalo-chat-product-card-button-border-radius": "999px",
      "--yalo-chat-product-confirmation-button-border-radius": "999px",
    });
  return v;
}

/* ================= Navigation ================= */

type PageId = string;
const NAV: { group: string; items: [PageId, string][] }[] = [
  { group: "Getting started", items: [["overview", "Overview"], ["theming", "Theming"], ["configuration", "Configuration"]] },
  {
    group: "Components",
    items: [
      ["header", "Header"],
      ["messages", "Messages"],
      ["buttons", "Message buttons"],
      ["quick-replies", "Quick replies"],
      ["welcome", "Welcome message"],
      ["feedback", "Feedback"],
      ["indicators", "Loading & typing"],
      ["voice", "Voice messages"],
      ["media", "Image, video & files"],
      ["price", "Price"],
      ["numeric", "Numeric input"],
      ["product-card", "Product card"],
      ["product-list", "Product list"],
      ["carousel", "Product carousel"],
      ["confirmation", "Product confirmation"],
      ["input", "Message input"],
    ],
  },
  { group: "Use cases", items: [["ordering-story", "Ordering, step by step"], ["photo-order", "Order from a photo"], ["voice-order", "Order from a voice note"], ["product-questions", "Product questions"]] },
];
const ALL = NAV.flatMap((g) => g.items);

const ICONS: Record<PageId, LucideIcon> = {
  overview: LayoutGrid,
  theming: Palette,
  configuration: Settings2,
  header: PanelTop,
  messages: MessagesSquare,
  buttons: RectangleHorizontal,
  "quick-replies": Reply,
  welcome: Hand,
  feedback: ThumbsUp,
  indicators: Loader,
  voice: Mic,
  media: ImageIcon,
  price: Tag,
  numeric: Calculator,
  "product-card": Package,
  "product-list": List,
  carousel: GalleryHorizontal,
  confirmation: BadgeCheck,
  input: TextCursorInput,
  "ordering-story": BookOpen,
  "photo-order": Camera,
  "voice-order": AudioLines,
  "product-questions": ShoppingBag,
};

// Current page + navigation, so page headers can show their icon and prev/next.
const NavCtx = createContext<{ page: PageId; go: (id: PageId) => void }>({ page: "overview", go: () => {} });

/* Visual language (light take on libraries.dev/beam): layered soft-gray
   surfaces instead of borders, large radii, everything a pill. */
const STAGE = "rounded-[24px] bg-[#f6f6f7]";

function IconTile({ id }: { id: PageId }) {
  const Icon = ICONS[id] ?? LayoutGrid;
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-[9px] bg-[#f6f6f7] text-neutral-500 ring-1 ring-black/[0.06]">
      <Icon className="size-[15px]" strokeWidth={1.75} />
    </span>
  );
}

export function SdkShowcase() {
  const [page, setPage] = useState<PageId>("overview");
  const [lang, setLang] = useState<Lang>("en");
  const [preset, setPreset] = useState("default");
  const [custom, setCustom] = useState<Custom>({});
  const vars = useMemo(() => buildVars(preset, custom), [preset, custom]);

  // Deep-linkable: #theming, #product-card, …
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (ALL.some(([id]) => id === h)) setPage(h);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  const go = (id: PageId) => {
    setPage(id);
    history.replaceState(null, "", `#${id}`);
    window.scrollTo({ top: 0 });
  };

  return (
    <LangProvider value={lang}>
      <NavCtx.Provider value={{ page, go }}>
      <div className="min-h-screen">
        <div className="mx-auto flex max-w-[1440px]">
          {/* Sidebar */}
          <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col px-4 lg:flex">
            <div className="flex items-center gap-2.5 px-3 pb-6 pt-8">
              <span className="flex size-7 items-center justify-center rounded-[9px] bg-neutral-900 text-[12px] font-bold text-white">Y</span>
              <span className="text-[16px] font-semibold tracking-tight">Chat SDK</span>
            </div>
            <nav className="-mx-1 flex-1 overflow-y-auto px-1 pb-6">
              {NAV.map((g) => (
                <div key={g.group} className="mb-8 flex flex-col gap-1">
                  <p className="mb-2 px-3 text-[13px] text-neutral-400">{g.group}</p>
                  {g.items.map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => go(id)}
                      aria-current={page === id ? "page" : undefined}
                      className={`flex w-full items-center gap-3 rounded-[14px] px-2 py-2 text-left text-[15px] transition-colors ${
                        page === id ? "bg-[#f2f2f3] font-medium text-neutral-900 ring-1 ring-black/[0.04]" : "text-neutral-600 hover:bg-[#f7f7f8] hover:text-neutral-900"
                      }`}
                    >
                      <IconTile id={id} />
                      {label}
                    </button>
                  ))}
                </div>
              ))}
            </nav>
            <div className="flex items-center justify-between px-3 py-4">
              <span className="text-[13px] text-neutral-400">Chat language</span>
              <Seg value={lang} onChange={(v) => setLang(v as Lang)} options={[["en", "EN"], ["es", "ES"]]} />
            </div>
          </aside>

          {/* Content */}
          <main className="min-w-0 flex-1 px-4 py-8 md:px-10 md:py-12">
            {/* Mobile nav */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="flex size-7 items-center justify-center rounded-[9px] bg-neutral-900 text-[12px] font-bold text-white">Y</span>
              <span className="text-[16px] font-semibold tracking-tight">Chat SDK</span>
              <div className="ml-auto">
                <Seg value={lang} onChange={(v) => setLang(v as Lang)} options={[["en", "EN"], ["es", "ES"]]} />
              </div>
            </div>
            <select value={page} onChange={(e) => go(e.target.value)} className="mb-8 w-full appearance-none rounded-full bg-[#f2f2f3] px-4 py-2.5 text-[15px] lg:hidden">
              {NAV.map((g) => (
                <optgroup key={g.group} label={g.group}>
                  {g.items.map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <div style={vars as CSSProperties} className="mx-auto max-w-[980px]">
              <Page id={page} go={go} preset={preset} setPreset={(p) => { setPreset(p); setCustom({}); }} custom={custom} setCustom={setCustom} vars={vars} />
            </div>
          </main>
        </div>
      </div>
      </NavCtx.Provider>
    </LangProvider>
  );
}

/* ================= Pages ================= */

function Page(props: { id: PageId; go: (id: PageId) => void; preset: string; setPreset: (p: string) => void; custom: Custom; setCustom: (c: Custom) => void; vars: Record<string, string> }) {
  switch (props.id) {
    case "overview":
      return <Overview go={props.go} />;
    case "theming":
      return <Theming {...props} />;
    case "configuration":
      return <Configuration />;
    case "ordering-story":
      return (
        <>
          <Title
            title="Ordering, step by step"
            lead="Explore how the SDK components work together throughout a store owner's ordering journey. Switch between channels to see how the same interaction patterns adapt to different entry points."
          />
          <OrderingStory />
        </>
      );
    case "photo-order":
      return <PhotoOrder />;
    case "voice-order":
      return <VoiceOrder />;
    case "product-questions":
      return <ProductQuestions />;
    default:
      return <ComponentPage id={props.id} />;
  }
}

function Title({ title, lead }: { title: string; lead: ReactNode }) {
  const { page, go } = useContext(NavCtx);
  const i = ALL.findIndex(([id]) => id === page);
  const prev = ALL[i - 1];
  const next = ALL[i + 1];
  const arrow = "flex size-10 items-center justify-center rounded-full bg-[#f2f2f3] text-neutral-700 transition-colors hover:bg-[#e9e9eb] disabled:opacity-40 disabled:hover:bg-[#f2f2f3]";
  return (
    <div className="mb-10">
      <div className="flex items-center justify-between gap-6">
        <h1 className="text-4xl font-bold tracking-[-0.03em] md:text-[44px] md:leading-[1.1]">{title}</h1>
        <div className="flex shrink-0 gap-2">
          <button className={arrow} disabled={!prev} onClick={() => prev && go(prev[0])} aria-label={prev ? `Previous: ${prev[1]}` : "Previous"} title={prev?.[1]}>
            <ArrowLeft className="size-[18px]" />
          </button>
          <button className={arrow} disabled={!next} onClick={() => next && go(next[0])} aria-label={next ? `Next: ${next[1]}` : "Next"} title={next?.[1]}>
            <ArrowRight className="size-[18px]" />
          </button>
        </div>
      </div>
      <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-neutral-500">{lead}</p>
    </div>
  );
}

function PillTabs<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="flex items-center gap-1" role="tablist">
      {options.map(([k, l]) => (
        <button
          key={k}
          role="tab"
          aria-selected={value === k}
          onClick={() => onChange(k)}
          className={`rounded-full px-4 py-1.5 text-[15px] transition-colors ${value === k ? "bg-[#f2f2f3] font-medium text-neutral-900 ring-1 ring-black/[0.04]" : "text-neutral-500 hover:text-neutral-900"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

const PLATFORMS = ["Web", "Android", "iOS", "Flutter", "React Native"];

function Overview({ go }: { go: (id: PageId) => void }) {
  const steps = usePhotoOrderSteps();
  const c = content(useLang());
  const lead = "A system of reusable components and interaction patterns for building conversational commerce experiences across web and mobile.";
  const tiles: { title: string; body: string; link: PageId; visual: ReactNode }[] = [
    {
      title: "Commerce components",
      body: "Product cards, carousels, quantity selectors and carts that allow users to shop directly within the conversation.",
      link: "product-card",
      visual: (
        // A real product card, cropped: the tile hints at it, the page shows it.
        <div className="pointer-events-none h-[132px] overflow-hidden rounded-[14px] bg-white p-2 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.12)]">
          <ProductCard product={c.groceries[0]} />
        </div>
      ),
    },
    {
      title: "Theming",
      body: "Over 200 design tokens to customize colors, typography, spacing and individual components.",
      link: "theming",
      visual: (
        <div className="flex flex-col items-start gap-3">
          <div className="flex gap-2.5">
            {["#2207f1", "#0B7A75", "#E4572E", "#111111"].map((sw) => (
              <span key={sw} className="size-[30px] rounded-full ring-[3px] ring-white" style={{ background: sw }} />
            ))}
          </div>
          <span className={`whitespace-nowrap rounded-[10px] bg-white px-3 py-2 text-[11.5px] text-neutral-700 ${geistMono.className}`}>--yalo-chat-send-btn-background</span>
        </div>
      ),
    },
    {
      title: "Configuration",
      body: "Enable or disable features such as quick replies, welcome messages, voice messages and attachments.",
      link: "configuration",
      visual: (
        <div className="flex flex-col gap-1.5">
          {([["Quick replies", true], ["Voice messages", true], ["Attachments", false]] as const).map(([l, on]) => (
            <span key={l} className="flex items-center justify-between rounded-[10px] bg-white px-3 py-2 text-[13px] text-neutral-700">
              {l}
              <span className={`flex h-[18px] w-[30px] rounded-full p-[2px] ${on ? "justify-end bg-neutral-900" : "bg-neutral-300"}`}>
                <span className="size-[14px] rounded-full bg-white" />
              </span>
            </span>
          ))}
        </div>
      ),
    },
    {
      title: "Use cases",
      body: "From store owners placing orders through photos or voice messages to shoppers browsing products and asking questions.",
      link: "photo-order",
      visual: (
        <div className="flex flex-wrap gap-1.5">
          {["Order Taking", "Loyalty", "Suggested items", "FAQ"].map((u) => (
            <span key={u} className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[12.5px] text-neutral-700">
              {u}
            </span>
          ))}
        </div>
      ),
    },
  ];
  const demo = <ScriptedChat still steps={steps} header={<ShopHeader />} />;

  return (
    <>
      {/* Mobile: one calm column, the demo first, then the features as a list. */}
      <div className="flex flex-col items-center text-center lg:hidden">
        <p className="text-[13px] font-medium text-neutral-400">Getting started</p>
        <h1 className="mt-2.5 text-[40px] font-bold leading-none tracking-[-0.035em]">Chat SDK</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-neutral-500">{lead}</p>
        <div className={`mt-8 w-full pb-5 pt-7 text-left ${STAGE}`}>
          <PhoneFrame label="Order from a photo">{demo}</PhoneFrame>
        </div>
        <div className="mt-9 w-full text-left">
          {tiles.map((tile) => (
            <button key={tile.title} onClick={() => go(tile.link)} className="group block w-full border-t border-neutral-200 pb-5 pt-[18px] text-left">
              <span className="flex items-center justify-between gap-3">
                <span className="text-[16px] font-semibold tracking-[-0.01em]">{tile.title}</span>
                <ArrowRight className="size-4 shrink-0 text-neutral-300 transition-colors group-hover:text-neutral-800" />
              </span>
              <span className="mt-1.5 block text-[14.5px] leading-relaxed text-neutral-500">{tile.body}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-neutral-400">Runs on</p>
        <p className="mt-1.5 text-[14px] font-medium">{PLATFORMS.join(" · ")}</p>
      </div>

      {/* Desktop: one screen. The demo tile crops the phone at its bottom
          edge; each feature tile carries a small piece of evidence. */}
      <div className="hidden flex-col lg:flex" style={{ height: "calc(100svh - 6rem)" }}>
        <div className="mb-9 flex items-end justify-between gap-12">
          <div>
            <h1 className="text-[48px] font-bold leading-none tracking-[-0.035em]">Chat SDK</h1>
            <p className="mt-3 max-w-[540px] text-[17px] leading-relaxed text-neutral-500">{lead}</p>
          </div>
          <div className="flex shrink-0 gap-1.5">
            {PLATFORMS.map((p) => (
              <span key={p} className="rounded-full px-3 py-1 text-[12.5px] text-neutral-700 ring-1 ring-inset ring-neutral-200">
                {p}
              </span>
            ))}
          </div>
        </div>
        <div className="grid min-h-0 flex-1 gap-3" style={{ gridTemplateColumns: "minmax(0, 400px) minmax(0, 1fr)" }}>
          <div className={`relative overflow-hidden ${STAGE}`}>
            <p className="flex items-center gap-2 px-6 pt-5 text-[13px] font-medium text-neutral-500">
              <span className="size-[7px] rounded-full bg-[#2207f1]" />
              Order from a photo
            </p>
            <div className="mt-5 px-6">
              <PhoneFrame>{demo}</PhoneFrame>
            </div>
          </div>
          <div className="grid min-h-0 grid-cols-2 gap-3" style={{ gridTemplateRows: "minmax(0, 1fr) minmax(0, 1fr)" }}>
            {tiles.map((tile) => (
              // A div, not a button: the visuals hold real SDK controls (buttons
              // can't nest). They're inert and hidden from assistive tech.
              <div
                key={tile.title}
                role="link"
                tabIndex={0}
                onClick={() => go(tile.link)}
                onKeyDown={(e) => e.key === "Enter" && go(tile.link)}
                className={`group flex min-h-0 cursor-pointer flex-col overflow-hidden p-[22px] text-left transition-colors hover:bg-[#f0f0f1] ${STAGE}`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="text-[16px] font-semibold tracking-[-0.01em]">{tile.title}</span>
                  <ArrowUpRight className="size-4 shrink-0 text-neutral-400 transition-colors group-hover:text-neutral-900" />
                </span>
                <span className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-500">{tile.body}</span>
                <div className="mt-auto pt-4" aria-hidden inert>
                  {tile.visual}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function Theming({ preset, setPreset, custom, setCustom, vars }: { preset: string; setPreset: (p: string) => void; custom: Custom; setCustom: (c: Custom) => void; vars: Record<string, string> }) {
  const c = content(useLang());
  return (
    // One screen on desktop, like Overview: the phone scales to fit.
    <div className="flex flex-col lg:h-[calc(100svh-6rem)]">
      <Title
        title="Theming"
        lead={
          <>
            Every surface reads a <code className={geistMono.className}>--yalo-chat-*</code> variable with a built-in fallback. Override a few and the whole chat follows. The controls below apply to every page of this showcase.
          </>
        }
      />
      <div className="grid min-h-0 flex-1 gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-[minmax(0,1fr)]">
        <div className="flex min-h-0 flex-col gap-6 lg:overflow-y-auto">
          <Control label="Preset">
            <Seg value={preset} onChange={setPreset} options={Object.entries(PRESETS).map(([k, p]) => [k, p.label])} />
          </Control>
          <Control label="Brand color">
            <div className="flex items-center gap-2">
              {SWATCHES.map((sw) => (
                <button
                  key={sw}
                  onClick={() => setCustom({ ...custom, brand: sw })}
                  className={`size-7 rounded-full ring-offset-2 transition ${custom.brand === sw ? "ring-2 ring-neutral-900" : "ring-1 ring-black/10"}`}
                  style={{ background: sw }}
                  aria-label={sw}
                />
              ))}
              <input type="color" value={custom.brand ?? "#2207f1"} onChange={(e) => setCustom({ ...custom, brand: e.target.value })} className="size-7 cursor-pointer rounded-full border-0 bg-transparent p-0" />
            </div>
          </Control>
          <Control label="Header">
            <Seg value={custom.headerStyle ?? (vars["--yalo-chat-header-background"] ? "brand" : "light")} onChange={(v) => setCustom({ ...custom, headerStyle: v as Custom["headerStyle"] })} options={[["light", "Light"], ["brand", "Brand"]]} />
          </Control>
          <Control label="Font">
            <Seg value={custom.font ?? (preset === "docs" ? "inter" : "system")} onChange={(v) => setCustom({ ...custom, font: v })} options={FONTS.map(([k, l]) => [k, l])} />
          </Control>
          <Control label="Corners">
            <Seg value={custom.radius ?? "default"} onChange={(v) => setCustom({ ...custom, radius: v as Custom["radius"] })} options={[["sharp", "Sharp"], ["default", "Default"], ["round", "Round"]]} />
          </Control>
        </div>
        <div className="flex min-h-0 justify-center py-2">
          <PhoneFrame fit label="Preview">
            <ChatWindow>
              <ShopHeader />
              <ChatBody>
                <UserText text={c.photo.addAll} />
                <AssistantProducts text={c.photo.read} products={c.groceries.slice(0, 2)} />
                <ProductConfirmation title={c.photo.confirmTitle} body={c.photo.confirmBody} button={c.photo.confirmButton} footer={c.photo.goToCart} clicked />
                <AssistantText text={c.voice.anythingElse} buttons={[{ text: c.voice.replies[0] }]} feedback />
                <TypingDots />
              </ChatBody>
              <QuickRepliesBar replies={c.voice.replies} />
              <ChatFooter />
            </ChatWindow>
          </PhoneFrame>
        </div>
      </div>
    </div>
  );
}

function Configuration() {
  const c = content(useLang());
  const [o, setO] = useState({ quickReplyType: "modal", welcome: "verticalQuickReplies", watermark: true, feedback: true, voice: true, attachment: true });
  const set = (k: keyof typeof o, v: string | boolean) => setO((p) => ({ ...p, [k]: v }));
  const code = `new YaloChatSdk.YaloChatClient({
  channelId: 'your-channel-id',
  organizationId: 'your-organization-id',
  channelName: '${c.shop}',
  target: 'yalo-chat',
  quickReplyType: '${o.quickReplyType}',
  welcomeMessageType: '${o.welcome}',${!o.watermark ? "\n  yaloWatermark: 'none'," : ""}${!o.feedback ? "\n  hideFeedbackButtons: true," : ""}${!o.voice ? "\n  hideVoiceButton: true," : ""}${!o.attachment ? "\n  hideAttachmentButton: true," : ""}
});`;
  return (
    // One screen on desktop, like Overview: both phones scale to fit.
    <div className="flex flex-col lg:h-[calc(100svh-6rem)]">
      <Title title="Configuration" lead="Each brand decides how the conversation behaves: where quick replies live, how the first message greets people, and which inputs are available." />
      <div className="mb-6 flex shrink-0 flex-wrap gap-x-6 gap-y-3">
        <Control label="quickReplyType" mono>
          <Seg value={o.quickReplyType} onChange={(v) => set("quickReplyType", v)} options={[["modal", "modal"], ["inline", "inline"]]} />
        </Control>
        <Control label="welcomeMessageType" mono>
          <Seg value={o.welcome} onChange={(v) => set("welcome", v)} options={[["none", "none"], ["verticalQuickReplies", "verticalQuickReplies"]]} />
        </Control>
        <div className="flex flex-wrap items-end gap-5">
          <Toggle label="Watermark" value={o.watermark} onChange={(v) => set("watermark", v)} />
          <Toggle label="Feedback" value={o.feedback} onChange={(v) => set("feedback", v)} />
          <Toggle label="Voice" value={o.voice} onChange={(v) => set("voice", v)} />
          <Toggle label="Attachments" value={o.attachment} onChange={(v) => set("attachment", v)} />
        </div>
      </div>
      <div className="grid min-h-0 flex-1 gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
      <div className="flex min-h-0 flex-wrap justify-center gap-6 lg:flex-nowrap">
        <PhoneFrame fit label="First message">
          <ChatWindow>
            <ChatHeader title={c.shop} avatarTone="warm" watermark={o.watermark} />
            <ChatBody>
              {o.welcome === "verticalQuickReplies" ? (
                <WelcomeVertical text={c.welcome.text} replies={c.welcome.replies} tone="warm" />
              ) : (
                <AssistantText text={c.welcome.text} replies={o.quickReplyType === "inline" ? c.welcome.replies : undefined} />
              )}
            </ChatBody>
            {o.welcome === "none" && o.quickReplyType === "modal" && <QuickRepliesBar replies={c.welcome.replies} />}
            <ChatFooter hideAttachment={!o.attachment} hideVoice={!o.voice} />
          </ChatWindow>
        </PhoneFrame>
        <PhoneFrame fit label="In conversation">
          <ChatWindow>
            <ChatHeader title={c.shop} avatarTone="warm" watermark={o.watermark} />
            <ChatBody>
              <UserText text={c.welcome.replies[0]} />
              <AssistantText text={c.voice.anythingElse} replies={o.quickReplyType === "inline" ? c.voice.replies : undefined} feedback={o.feedback} />
            </ChatBody>
            {o.quickReplyType === "modal" && <QuickRepliesBar replies={c.voice.replies} />}
            <ChatFooter hideAttachment={!o.attachment} hideVoice={!o.voice} />
          </ChatWindow>
        </PhoneFrame>
      </div>
      <div className="min-h-0 self-start overflow-auto lg:max-h-full">
        <Code title="index.html" code={code} />
      </div>
      </div>
    </div>
  );
}

function UseCaseLayout({ title, lead, flow, children }: { title: string; lead: string; flow: string[]; children: ReactNode }) {
  return (
    <>
      <Title title={title} lead={lead} />
      <ol className="mb-5 flex flex-wrap items-center gap-2 text-[14px]">
        {flow.map((f, i) => (
          <li key={f} className="flex items-center gap-2">
            <span className="rounded-full bg-[#f2f2f3] px-3.5 py-1.5">
              <span className="mr-1.5 text-neutral-400">{i + 1}</span>
              {f}
            </span>
            {i < flow.length - 1 && <ArrowRight className="size-3.5 text-neutral-300" />}
          </li>
        ))}
      </ol>
      {children}
    </>
  );
}

function PhotoOrder() {
  const steps = usePhotoOrderSteps();
  return (
    <UseCaseLayout
      title="Order from a photo"
      lead="A store owner takes a photo of their handwritten restock list. The assistant identifies the products and pre-fills their quantities, allowing the store owner to review, adjust and confirm the order without leaving the conversation."
      flow={["Photo of the list", "Products with quantities", "Add to cart", "Confirm order"]}
    >
      <div className={`${STAGE} flex justify-center px-4 py-10 md:py-14`}>
        <PhoneFrame label="In-app · full screen">
          <ScriptedChat steps={steps} header={<ShopHeader />} />
        </PhoneFrame>
      </div>
    </UseCaseLayout>
  );
}

function VoiceOrder() {
  const steps = useVoiceOrderSteps();
  return (
    <UseCaseLayout
      title="Order from a voice note"
      lead="A store owner places an order using a voice message. The assistant summarizes the request, matches it to available products and checks whether anything is missing before proceeding with the order."
      flow={["Voice note", "Transcript", "Matched products", "Anything else?", "Confirm order"]}
    >
      <div className={`${STAGE} flex justify-center px-4 py-10 md:py-14`}>
        <PhoneFrame label="In-app · full screen">
          <ScriptedChat steps={steps} header={<ShopHeader />} />
        </PhoneFrame>
      </div>
    </UseCaseLayout>
  );
}

function ProductQuestions() {
  const steps = useProductQuestionSteps();
  return (
    <UseCaseLayout
      title="Product questions"
      lead="A shopper opens the chat from a department store's product page. The assistant uses the context of the current product to initiate the conversation and answer questions about colors, availability and store pickup without navigating away."
      flow={["Opens with product context", "Other colors", "Store availability", "Hold in store"]}
    >
      <div className={`${STAGE} p-3 md:p-8`}>
        <BrowserFrame>
          <ScriptedChat steps={steps} header={<StoreHeader />} />
        </BrowserFrame>
      </div>
      <div className="mt-3">
        <Code title="openContext" code={`openContext: { source: 'product-page', sku: 'VAL-TOTE-01' }`} />
      </div>
    </UseCaseLayout>
  );
}

/* ================= Component pages ================= */

type Comp = { title: string; tag: string; lead: string; preview: ReactNode; variants?: [string, ReactNode][]; tokens: [string, string][] };

function useComponents(): Record<string, Comp> {
  const c = content(useLang());
  const en = useLang() === "en";
  return {
    header: {
      title: "Header",
      tag: "yalo-chat-header",
      lead: "Displays the channel name, an optional avatar and status, Yalo branding, and a close button.",
      preview: <ChatHeader title={c.shop} avatarTone="warm" />,
      variants: [
        ["Without avatar or watermark", <ChatHeader key="a" title={c.shop} avatar={false} watermark={false} />],
        ["With status", <ChatHeader key="b" title={c.shop} avatarTone="warm" status={en ? "Online" : "En línea"} />],
      ],
      tokens: [
        ["--yalo-chat-header-background", "#f1f5fc"],
        ["--yalo-chat-header-color", "#010101"],
        ["--yalo-chat-header-padding", "12px 16px"],
        ["--yalo-chat-header-title-font-size", "1.2rem"],
        ["--yalo-chat-header-title-font-weight", "600"],
        ["--yalo-chat-header-watermark-color", "#747474"],
        ["--yalo-chat-header-icon-width", "3rem"],
        ["--yalo-chat-close-btn-color", "#010101"],
      ],
    },
    messages: {
      title: "Messages",
      tag: "user-message · assistant-message",
      lead: "User messages appear in right-aligned bubbles, while assistant messages use an open layout with Markdown support and optional headers and footers.",
      preview: (
        <div className="py-2">
          <UserText text={c.welcome.replies[0]} />
          <AssistantText text={c.photo.done} />
        </div>
      ),
      variants: [
        ["With header and footer", <AssistantText key="a" header={en ? "Weekly promo" : "Promoción de la semana"} text={en ? "20% off all beverages." : "20% de descuento en bebidas."} footer={en ? "Valid until Sunday" : "Válido hasta el domingo"} />],
        ["Not delivered", <UserText key="b" text={c.photo.addAll} error />],
      ],
      tokens: [
        ["--yalo-chat-user-message-background", "#f9fafc"],
        ["--yalo-chat-user-message-color", "#181818"],
        ["--yalo-chat-user-message-border-radius", "1.125rem 1.125rem 0.25rem 1.125rem"],
        ["--yalo-chat-bubble-padding", "0.5rem 0.75rem"],
        ["--yalo-chat-assistant-message-color", "#181818"],
        ["--yalo-chat-assistant-message-padding", "0 0 0 0.5rem"],
        ["--yalo-chat-message-footer-color", "#7c8086"],
        ["--yalo-chat-user-message-error-color", "#a01600"],
      ],
    },
    buttons: {
      title: "Message buttons",
      tag: "assistant-message .buttons",
      lead: "Postback buttons allow users to respond directly within the conversation and retain their selected state. Link buttons open external URLs and include an arrow to indicate navigation.",
      preview: <AssistantText text={en ? "How would you like to pay?" : "¿Cómo quieres pagar?"} buttons={[{ text: en ? "Cash on delivery" : "Efectivo al recibir" }, { text: en ? "Card" : "Tarjeta" }, { text: en ? "See payment methods" : "Ver métodos de pago", type: "link" }]} />,
      tokens: [
        ["--yalo-chat-buttons-border-color", "#9db1c8"],
        ["--yalo-chat-buttons-border-radius", "0.5rem"],
        ["--yalo-chat-buttons-padding", "0.5rem"],
        ["--yalo-chat-buttons-gap", "0.5rem"],
        ["--yalo-chat-buttons-hover-background", "#dde4ec"],
        ["--yalo-chat-buttons-selected-background", "#dde4ec"],
        ["--yalo-chat-buttons-font-size", "0.875rem"],
      ],
    },
    "quick-replies": {
      title: "Quick replies",
      tag: "chat-quick-replies · quickReplyType",
      lead: "Suggested responses and actions that reduce the need for typing. They can appear in a dedicated bar above the message input or inline, below the corresponding message.",
      preview: (
        <div className="pt-3">
          <QuickRepliesBar replies={c.welcome.replies} />
        </div>
      ),
      variants: [["inline", <AssistantText key="a" text={c.voice.anythingElse} replies={c.voice.replies} />]],
      tokens: [
        ["--yalo-chat-quick-replies-chip-border-color", "#9db1c8"],
        ["--yalo-chat-quick-replies-chip-border-radius", "1.125rem"],
        ["--yalo-chat-quick-replies-chip-padding", "0.5rem 0.75rem"],
        ["--yalo-chat-quick-replies-chip-hover-background", "#dde4ec"],
        ["--yalo-chat-quick-replies-gap", "0.5rem"],
        ["--yalo-chat-quick-replies-border", "1px solid #e8e8e8"],
      ],
    },
    welcome: {
      title: "Welcome message",
      tag: "welcomeMessageType: verticalQuickReplies",
      lead: "Before the conversation begins, a centered layout introduces the assistant with an avatar, a welcome message and vertically arranged quick replies.",
      preview: (
        <div className="py-6">
          <WelcomeVertical text={c.welcome.text} replies={c.welcome.replies} tone="warm" />
        </div>
      ),
      tokens: [
        ["--yalo-chat-welcome-image-width", "3rem"],
        ["--yalo-chat-vertical-quick-replies-chip-max-width", "20rem"],
        ["--yalo-chat-vertical-quick-replies-message-background", "transparent"],
      ],
    },
    feedback: {
      title: "Feedback",
      tag: "hideFeedbackButtons",
      lead: "Users can rate individual assistant responses with a thumbs up or down. Feedback is optional, reversible and excluded from the welcome message.",
      preview: <AssistantText text={c.photo.done} feedback />,
      variants: [["Rated", <div key="a" className="px-2 py-1"><Feedback initial="up" /></div>]],
      tokens: [
        ["--yalo-chat-feedback-button-color", "#7c8086"],
        ["--yalo-chat-feedback-button-selected-color", "#181818"],
        ["--yalo-chat-feedback-button-hover-background", "#dde4ec"],
      ],
    },
    indicators: {
      title: "Loading & typing",
      tag: "dot-loader · spinner",
      lead: "Typing indicators provide feedback while the assistant prepares a response. A separate loading indicator appears while retrieving conversation history.",
      preview: <TypingDots />,
      variants: [["Spinner", <Spinner key="a" />]],
      tokens: [
        ["--yalo-chat-dot-color", "#2207f1"],
        ["--yalo-chat-spinner-color", "#2207f1"],
      ],
    },
    voice: {
      title: "Voice messages",
      tag: "voice-message · waveform-recorder",
      lead: "Users can play voice messages directly within the conversation. During recording, the message input displays a live waveform and a timer.",
      preview: <UserVoice seconds={11} />,
      variants: [["Recording", <ChatFooter key="a" recording />]],
      tokens: [
        ["--yalo-chat-waveform-color", "No default"],
        ["--yalo-chat-play-button-color", "#7c8086"],
        ["--yalo-chat-waveform-timer-color", "#7c8086"],
        ["--yalo-chat-waveform-max-width", "12rem"],
      ],
    },
    media: {
      title: "Image, video & files",
      tag: "image-message · video-message · attachment-message",
      lead: "Images and videos are displayed within the conversation, with support for optional captions. Documents use a compact layout.",
      preview: <AssistantImage caption={en ? "Here's the new packaging" : "Así se ve el empaque nuevo"} />,
      variants: [
        ["Loading", <AssistantImage key="a" loading />],
        ["Video", <AssistantVideo key="b" caption={en ? "How to place an order" : "Cómo hacer tu pedido"} />],
        ["File", <UserAttachment key="c" name={en ? "invoice-october.pdf" : "factura-octubre.pdf"} />],
      ],
      tokens: [
        ["--yalo-chat-image-border-radius", "1.125rem"],
        ["--yalo-chat-video-border-radius", "1.125rem"],
        ["--yalo-chat-attachment-icon-color", "#7c8086"],
      ],
    },
    price: {
      title: "Price",
      tag: "product-message-price",
      lead: "Displays the current product price, with optional per-unit pricing. Discounted prices are highlighted in red alongside the original price.",
      preview: (
        <div className="flex flex-col gap-3 p-4">
          <Price price={c.groceries[1].price} />
          <Price price={c.groceries[0].price} salePrice={c.groceries[0].salePrice} />
          <Price price={c.groceries[0].price} salePrice={c.groceries[0].salePrice} perSubunit={(c.groceries[0].salePrice ?? 0) / 12} />
        </div>
      ),
      tokens: [
        ["--yalo-chat-product-price-background", "#eef2f7"],
        ["--yalo-chat-product-price-color", "#111111"],
        ["--yalo-chat-product-price-sale-color", "#d32f2f"],
        ["--yalo-chat-product-price-strike-color", "#7c8086"],
        ["--yalo-chat-product-price-radius", "2.0625em"],
      ],
    },
    numeric: {
      title: "Numeric input",
      tag: "numeric-input",
      lead: "Allows users to adjust product quantities in their corresponding units. Unit labels adapt to the selected quantity, and the decrement button is disabled when the minimum is reached.",
      preview: <NumericDemo unit={c.groceries[0].unitName} sub={c.groceries[0].subunitName!} />,
      tokens: [
        ["--yalo-chat-numeric-border-color", "#dde4ec"],
        ["--yalo-chat-numeric-icon-color", "#334155"],
        ["--yalo-chat-numeric-radius", "0.5rem"],
        ["--yalo-chat-numeric-button-hover-background", "rgba(34, 7, 241, 0.08)"],
      ],
    },
    "product-card": {
      title: "Product card",
      tag: "product-card",
      lead: "Brings together product information, pricing, quantity selectors and cart actions in a single component. The cart button reflects the current state of the product, from adding an item to updating its quantity.",
      preview: (
        <CardFrame>
          <ProductCard product={{ ...c.groceries[0], unitsAdded: 0 }} />
        </CardFrame>
      ),
      variants: [
        ["Loading", <CardFrame key="a"><ProductCard product={c.groceries[2]} forceState="loading" /></CardFrame>],
        ["In the cart: change a quantity to update", <CardFrame key="b"><ProductCard product={{ ...c.groceries[1], inCart: true }} /></CardFrame>],
      ],
      tokens: [
        ["--yalo-chat-product-title-color", "#111111"],
        ["--yalo-chat-product-image-radius", "0.125em"],
        ["--yalo-chat-product-card-button-background", "#111111"],
        ["--yalo-chat-product-card-button-background-clicked", "#0b996d"],
        ["--yalo-chat-product-card-button-border-radius", "0.5rem"],
        ["--yalo-chat-product-message-card-border-color", "#dde4ec"],
        ["--yalo-chat-product-message-card-radius", "1rem"],
      ],
    },
    "product-list": {
      title: "Product list",
      tag: "product-message · vertical",
      lead: "A vertical list of horizontal product cards. The initial view is limited to three products, with the option to expand the list.",
      preview: <AssistantProducts products={c.groceries} />,
      tokens: [
        ["--yalo-chat-product-message-gap", "1rem"],
        ["--yalo-chat-product-message-card-padding", "1rem"],
        ["--yalo-chat-product-message-expand-color", "#2207f1"],
      ],
    },
    carousel: {
      title: "Product carousel",
      tag: "product-message · horizontal",
      lead: "A horizontally scrollable collection of product cards, with snap behavior to keep individual products in view.",
      preview: <AssistantProducts products={c.bags} direction="horizontal" />,
      tokens: [
        ["--yalo-chat-product-message-gap", "1rem"],
        ["--yalo-chat-product-message-card-background", "#ffffff"],
      ],
    },
    confirmation: {
      title: "Product confirmation",
      tag: "product-confirmation-message",
      lead: "Presents an order summary and a confirmation action. Once confirmed, the component displays a success state and a link to the cart.",
      preview: <ProductConfirmation title={c.photo.confirmTitle} body={c.photo.confirmBody} button={c.photo.confirmButton} footer={c.photo.goToCart} />,
      variants: [["Confirmed", <ProductConfirmation key="a" title={c.photo.confirmTitle} body={c.photo.confirmBody} button={c.photo.confirmButton} footer={c.photo.goToCart} clicked />]],
      tokens: [
        ["--yalo-chat-product-confirmation-button-background", "#111111"],
        ["--yalo-chat-product-confirmation-button-background-clicked", "#0b996d"],
        ["--yalo-chat-product-confirmation-gap", "0.75rem"],
        ["--yalo-chat-product-confirmation-footer-color", "#444444"],
      ],
    },
    input: {
      title: "Message input",
      tag: "chat-footer",
      lead: "Combines text, voice and attachments in a single input. The primary action switches between recording and sending a message depending on whether text has been entered.",
      preview: <ChatFooter />,
      variants: [
        ["With text", <ChatFooter key="a" initialText={c.photo.addAll} />],
        ["hideAttachmentButton + hideVoiceButton", <ChatFooter key="b" hideAttachment hideVoice />],
        ["Chips wrapping", <div key="c" className="px-2 pb-2"><InlineChips replies={en ? ["Beverages", "Snacks", "Dairy", "Cleaning", "Pantry", "Personal care"] : ["Bebidas", "Botanas", "Lácteos", "Limpieza", "Abarrotes", "Cuidado personal"]} /></div>],
      ],
      tokens: [
        ["--yalo-chat-send-btn-background", "#2207f1"],
        ["--yalo-chat-input-border", "1px solid #e8e8e8"],
        ["--yalo-chat-input-border-radius", "25.5px"],
        ["--yalo-chat-input-placeholder-color", "#757575"],
        ["--yalo-chat-attachment-button-color", "#7c8086"],
        ["--yalo-chat-action-button-size", "2.5rem"],
      ],
    },
  };
}

function ComponentPage({ id }: { id: string }) {
  const comps = useComponents();
  const c = comps[id];
  const [tab, setTab] = useState<"preview" | "tokens">("preview");
  if (!c) return null;
  return (
    <>
      <Title title={c.title} lead={c.lead} />

      <div className="mb-5">
        <PillTabs value={tab} onChange={setTab} options={[["preview", "Preview"], ["tokens", "Tokens"]]} />
      </div>

      {tab === "preview" ? (
        <>
          {/* Hero stage */}
          <div className={`${STAGE} relative flex min-h-[420px] items-center justify-center px-6 py-14 md:px-10`}>
            <span className={`absolute left-6 top-5 text-[11px] text-neutral-400 ${geistMono.className}`}>{c.tag}</span>
            <Surface className="w-full max-w-[400px] overflow-hidden rounded-[18px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]">{c.preview}</Surface>
          </div>

          {/* Variants, bento */}
          {c.variants && (
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {c.variants.map(([label, node], i) => (
                <div
                  key={label}
                  className={`${STAGE} flex min-h-[300px] flex-col p-5 ${c.variants!.length % 2 === 1 && i === c.variants!.length - 1 ? "md:col-span-2" : ""}`}
                >
                  <p className="text-[13px] text-neutral-500">{label}</p>
                  <div className="flex flex-1 items-center justify-center py-6">
                    <Surface className="w-full max-w-[400px] overflow-hidden rounded-[18px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]">{node}</Surface>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className={`${STAGE} overflow-hidden px-2 py-1`}>
          <table className="w-full text-left text-[13px]">
            <thead className="text-neutral-400">
              <tr>
                <th className="px-4 py-3 font-normal">Variable</th>
                <th className="px-4 py-3 font-normal">Default</th>
              </tr>
            </thead>
            <tbody className={geistMono.className}>
              {c.tokens.map(([k, v]) => (
                <tr key={k} className="border-t border-black/[0.05]">
                  <td className="px-4 py-3 text-[12px] text-neutral-800">{k}</td>
                  <td className="px-4 py-3 text-[12px] text-neutral-500">
                    <span className="inline-flex items-center gap-2">
                      {/^#|rgba/.test(v) && <span className="size-3 rounded-full ring-1 ring-black/10" style={{ background: v }} />}
                      {v}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function NumericDemo({ unit, sub }: { unit: string; sub: string }) {
  const [a, setA] = useState(2);
  const [b, setB] = useState(0);
  return (
    <div className="flex flex-col gap-2 p-4">
      <NumericInput value={a} unitName={unit} onChange={setA} />
      <NumericInput value={b} unitName={sub} onChange={setB} />
    </div>
  );
}

/* ================= Showcase chrome (site styles, not SDK) ================= */

function CardFrame({ children }: { children: ReactNode }) {
  return (
    <div className="p-3">
      <div
        style={{
          background: "var(--yalo-chat-product-message-card-background, #ffffff)",
          border: "1px solid var(--yalo-chat-product-message-card-border-color, #dde4ec)",
          borderRadius: "var(--yalo-chat-product-message-card-radius, 1rem)",
          padding: "var(--yalo-chat-product-message-card-padding, 1rem)",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function Code({ title, code }: { title: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-[24px] bg-[#f6f6f7] text-neutral-800">
      <div className="border-b border-black/[0.05] px-5 py-3">
        <span className={`text-[11px] text-neutral-400 ${geistMono.className}`}>{title}</span>
      </div>
      <pre className={`max-h-[420px] overflow-auto p-5 text-[12px] leading-relaxed ${geistMono.className}`}>{code}</pre>
    </div>
  );
}

function Control({ label, mono, children }: { label: string; mono?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className={`text-[12px] text-neutral-500 ${mono ? geistMono.className : ""}`}>{label}</span>
      {children}
    </div>
  );
}

function Seg({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div className="inline-flex w-fit flex-wrap rounded-full bg-[#f2f2f3] p-1">
      {options.map(([k, l]) => (
        <button
          key={k}
          onClick={() => onChange(k)}
          className={`rounded-full px-3 py-1 text-[13px] transition-colors ${value === k ? "bg-white font-medium text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-800"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!value)} className="flex items-center gap-2 text-[13px] text-neutral-700">
      <span className={`relative h-5 w-9 rounded-full transition-colors ${value ? "bg-neutral-900" : "bg-black/15"}`}>
        <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${value ? "left-[18px]" : "left-0.5"}`} />
      </span>
      {label}
    </button>
  );
}
