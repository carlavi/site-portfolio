"use client";

import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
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
  PanelTop,
  RectangleHorizontal,
  Reply,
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
  ChatFooter,
  ChatHeader,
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
import { HelloTitle } from "./hello-title";
import { PIPA_VARS } from "./pipa-theme";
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

/* ================= Theme ================= */

// Every page shows the chat in PIPA, the showcase's demo brand (see pipa-theme.ts).

/* ================= Navigation ================= */

type PageId = string;
const NAV: { group: string; items: [PageId, string][] }[] = [
  { group: "Getting started", items: [["overview", "Overview"]] },
  { group: "Use cases", items: [["ordering-story", "Ordering, step by step"], ["photo-order", "Order from a photo"], ["voice-order", "Order from a voice note"], ["product-questions", "Product questions"]] },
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
];
const ALL = NAV.flatMap((g) => g.items);

const ICONS: Record<PageId, LucideIcon> = {
  overview: LayoutGrid,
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

  // Deep-linkable: #photo-order, #product-card, …
  useEffect(() => {
    const fromHash = () => {
      const raw = window.location.hash.slice(1);
      // Old links to pages that were removed (theming and configuration now
      // live in the official docs) land on the Overview.
      const h = ["theming", "configuration", "customization"].includes(raw) ? "overview" : raw;
      if (h !== raw) history.replaceState(null, "", `#${h}`);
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

            <div style={PIPA_VARS as CSSProperties} className="mx-auto max-w-[980px]">
              <Page id={page} go={go} />
            </div>
          </main>
        </div>
      </div>
      </NavCtx.Provider>
    </LangProvider>
  );
}

/* ================= Pages ================= */

function Page(props: { id: PageId; go: (id: PageId) => void }) {
  switch (props.id) {
    case "overview":
      return <Overview go={props.go} />;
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
// Official docs on GitHub (web SDK): theming guide and the client options.
const DOCS = {
  theming: "https://github.com/yalochat/chat-sdk/blob/main/web-sdk/doc/theming.md",
  configuration: "https://github.com/yalochat/chat-sdk/tree/main/web-sdk#configuration",
};

// GitHub's mark (Octicons "mark-github"), for tiles that leave the showcase.
function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className={className}>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function Overview({ go }: { go: (id: PageId) => void }) {
  const steps = usePhotoOrderSteps();
  const c = content(useLang());
  const lead = "A system of reusable components and interaction patterns for building conversational commerce experiences across web and mobile.";
  // Showcase pages first, then the ones that open the docs on GitHub.
  // A link is a showcase page, or a URL that opens in a new tab.
  const open = (link: string) => (link.startsWith("http") ? window.open(link, "_blank", "noopener,noreferrer") : go(link));
  const tiles: { title: string; body: string; link: string; visual: ReactNode }[] = [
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
    {
      title: "Theming",
      body: "Over 200 design tokens to customize colors, typography, spacing and individual components.",
      link: DOCS.theming,
      visual: (
        <div className="flex flex-col items-start gap-3">
          <div className="flex gap-2.5">
            {["#286044", "#F6C65D", "#87365B", "#E65C48"].map((sw) => (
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
      link: DOCS.configuration,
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
  ];
  const demo = <ScriptedChat still steps={steps} header={<ShopHeader />} />;

  return (
    <>
      {/* Mobile: one calm column, the demo first, then the features as a list. */}
      <div className="flex flex-col items-center text-center lg:hidden">
        <p className="text-[13px] font-medium text-neutral-400">Getting started</p>
        <HelloTitle size={40} align="center" once="overview" className="mt-2.5">
          <p className="mt-3 text-[17px] leading-relaxed text-neutral-500">{lead}</p>
        </HelloTitle>
        <div className={`mt-8 w-full pb-5 pt-7 text-left ${STAGE}`}>
          <PhoneFrame label="Order from a photo">{demo}</PhoneFrame>
        </div>
        <div className="mt-9 w-full text-left">
          {tiles.map((tile) => (
            <button key={tile.title} onClick={() => open(tile.link)} aria-label={tile.link.startsWith("http") ? `${tile.title}: documentation on GitHub (opens in a new tab)` : undefined} className="group block w-full border-t border-neutral-200 pb-5 pt-[18px] text-left">
              <span className="flex items-center justify-between gap-3">
                <span className="text-[16px] font-semibold tracking-[-0.01em]">{tile.title}</span>
                {tile.link.startsWith("http") ? (
                  <span className="flex shrink-0 items-center gap-1 text-neutral-400 transition-colors group-hover:text-neutral-900">
                    <GithubMark className="size-4" />
                    <ArrowUpRight className="size-3.5" />
                  </span>
                ) : (
                  <ArrowRight className="size-4 shrink-0 text-neutral-300 transition-colors group-hover:text-neutral-800" />
                )}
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
          <HelloTitle size={48} once="overview">
            <p className="mt-3 max-w-[540px] text-[17px] leading-relaxed text-neutral-500">{lead}</p>
          </HelloTitle>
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
              <span className="size-[7px] rounded-full" style={{ background: "#286044" }} />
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
                aria-label={tile.link.startsWith("http") ? `${tile.title}: documentation on GitHub (opens in a new tab)` : tile.title}
                onClick={() => open(tile.link)}
                onKeyDown={(e) => e.key === "Enter" && open(tile.link)}
                className={`group flex min-h-0 cursor-pointer flex-col overflow-hidden p-[22px] text-left transition-colors hover:bg-[#f0f0f1] ${STAGE}`}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="text-[16px] font-semibold tracking-[-0.01em]">{tile.title}</span>
                  {tile.link.startsWith("http") ? (
                    // Leaves the showcase: GitHub's mark says where to.
                    <span className="flex shrink-0 items-center gap-1 text-neutral-400 transition-colors group-hover:text-neutral-900">
                      <GithubMark className="size-4" />
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  ) : (
                    <ArrowUpRight className="size-4 shrink-0 text-neutral-400 transition-colors group-hover:text-neutral-900" />
                  )}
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
      preview: <ChatHeader title={c.shop} avatarTone="pipa" />,
      variants: [
        ["Without avatar or watermark", <ChatHeader key="a" title={c.shop} avatar={false} watermark={false} />],
        ["With status", <ChatHeader key="b" title={c.shop} avatarTone="pipa" status={en ? "Online" : "En línea"} />],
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
          <WelcomeVertical text={c.welcome.text} replies={c.welcome.replies} tone="pipa" />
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
      preview: <AssistantProducts products={c.catalog} />,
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
      preview: <AssistantProducts products={c.catalog} direction="horizontal" />,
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

