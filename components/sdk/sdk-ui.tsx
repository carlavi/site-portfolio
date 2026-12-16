"use client";

import { createContext, useContext, useState, type CSSProperties, type ReactNode } from "react";
import { caveat } from "@/lib/fonts";
import s from "./sdk.module.css";
import { PipaOrb } from "./pipa-orb";

// React recreation of Yalo's Web Chat SDK components (web-sdk/src/ui in
// github.com/yalochat/chat-sdk). Structure and behavior mirror the Lit
// originals; visuals come from sdk.module.css, which reads the SDK's own
// --yalo-chat-* variables (with its defaults), so theming works the same.
// Built-in UI strings are the SDK's own (en + es locale). Showcase-only.

/* ---------------- Language ---------------- */

export type Lang = "en" | "es";

const STRINGS = {
  en: {
    by: "By",
    placeholder: "Write a message...",
    addToCart: "Add to cart",
    inCart: "In the cart",
    updateCart: "Update the cart",
    showMore: "Show more",
    showLess: "Show less",
    notDelivered: "Not delivered.",
    retry: "Retry",
    rate: "Rate this response",
    close: "Close chat",
  },
  es: {
    by: "Por",
    placeholder: "Escribe un mensaje...",
    addToCart: "Agregar al carrito",
    inCart: "En el carrito",
    updateCart: "Actualizar el carrito",
    showMore: "Mostrar más",
    showLess: "Mostrar menos",
    notDelivered: "No entregado.",
    retry: "Reintentar",
    rate: "Califica esta respuesta",
    close: "Cerrar chat",
  },
};

const LangContext = createContext<Lang>("en");
export const LangProvider = LangContext.Provider;
export const useLang = () => useContext(LangContext);
const useT = () => STRINGS[useLang()];

const FORMATTERS = {
  en: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }),
  es: new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }),
};
export function useMoney() {
  const lang = useLang();
  return (n: number) => FORMATTERS[lang].format(n);
}

function plural(n: number, w: string, lang: Lang) {
  if (n === 1) return w;
  if (lang === "en") return /(x|s|ch|sh)$/.test(w) ? `${w}es` : `${w}s`;
  return /[aeiou]$/.test(w) ? `${w}s` : `${w}es`;
}

/* ---------------- Primitives ---------------- */

export function Icon({ name, filled, className = "", style }: { name: string; filled?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <span className={`${s.icon} ${filled ? s.iconFilled : ""} ${className}`} style={style} aria-hidden>
      {name}
    </span>
  );
}

// **bold**, *italic*, [link](url) — the SDK renders markdown in assistant text.
function md(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((p, i) => {
    if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("*")) return <em key={i}>{p.slice(1, -1)}</em>;
    const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <a key={i} href={link[2]} onClick={(e) => e.preventDefault()}>{link[1]}</a>;
    return p;
  });
}

/* ---------------- Window & header ---------------- */

export function ChatWindow({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div className={s.window} style={style}>
      {children}
    </div>
  );
}

export function ChatBody({ children, bodyRef }: { children: ReactNode; bodyRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div className={s.body} ref={bodyRef}>
      {children}
    </div>
  );
}

export function Surface({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`${s.surface} ${className}`} style={style}>
      {children}
    </div>
  );
}

export type AvatarTone = "blue" | "warm" | "dark" | "pipa" | "maison";

export function Avatar({ className, tone = "blue" }: { className: string; tone?: AvatarTone }) {
  // Stand-in for the channel image the integrator passes in.
  // PIPA, the showcase's demo brand: its animated orb.
  if (tone === "pipa") return <PipaOrb className={className} />;
  // Maison, the web demo store: a black disc with a small sparkle.
  if (tone === "maison")
    return (
      <span className={className} style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#141414", color: "#fff" }}>
        <svg viewBox="0 0 24 24" width="52%" height="52%" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden>
          <path d="M10 3.5 11.6 8.4 16.5 10 11.6 11.6 10 16.5 8.4 11.6 3.5 10 8.4 8.4Z" />
          <path d="M17.5 14.5 18.2 16.3 20 17 18.2 17.7 17.5 19.5 16.8 17.7 15 17 16.8 16.3Z" />
        </svg>
      </span>
    );
  const bg = {
    blue: "radial-gradient(circle at 35% 30%, #ffffff 0%, #c9d6ff 35%, #8ea2f5 70%, #6c7fe0 100%)",
    warm: "radial-gradient(circle at 35% 30%, #fff7e6 0%, #ffd79a 40%, #f2a65a 75%, #d9773a 100%)",
    dark: "radial-gradient(circle at 35% 30%, #f5f5f5 0%, #bdbdbd 40%, #3a3a3a 85%)",
  }[tone];
  return <span className={className} style={{ display: "block", background: bg }} />;
}

export function ChatHeader({
  title,
  status,
  avatar = true,
  avatarTone,
  watermark = true,
  closeButton = true,
}: {
  title: string;
  status?: string;
  avatar?: boolean;
  avatarTone?: AvatarTone;
  watermark?: boolean;
  closeButton?: boolean;
}) {
  const t = useT();
  return (
    <header className={s.header}>
      {avatar && <Avatar className={s.headerIcon} tone={avatarTone} />}
      <div className={s.headerTitleGroup}>
        <h1 className={s.headerTitle}>{title}</h1>
        {status && <p className={s.headerStatus}>{status}</p>}
        {watermark && (
          <p className={s.watermark}>
            {t.by} <b>Yalo</b>
          </p>
        )}
      </div>
      {closeButton && (
        <button className={s.closeBtn} aria-label={t.close}>
          <Icon name="close" />
        </button>
      )}
    </header>
  );
}

/* ---------------- Messages ---------------- */

export function UserText({ text, error }: { text: string; error?: boolean }) {
  const t = useT();
  if (error) {
    return (
      <div className={s.userRow}>
        <div className={s.errorWrapper} role="button">
          <div className={s.errorRow}>
            <Icon name="error" filled className={s.errorIcon} />
            <span className={s.userBubble}>{text}</span>
          </div>
          <span className={s.errorLabel}>
            {t.notDelivered} <span className={s.retry}>{t.retry}</span>
          </span>
        </div>
      </div>
    );
  }
  return (
    <div className={s.userRow}>
      <span className={s.userBubble}>{text}</span>
    </div>
  );
}

export function UserVoice({ seconds = 14 }: { seconds?: number }) {
  return (
    <div className={s.userRow}>
      <div className={s.userVoiceBubble}>
        <VoicePlayer seconds={seconds} />
      </div>
    </div>
  );
}

export function UserAttachment({ name }: { name: string }) {
  return (
    <div className={s.userRow}>
      <span className={s.userBubble}>
        <Attachment name={name} />
      </span>
    </div>
  );
}

// A user-sent photo of a handwritten shopping list (the "order from a
// photo" use case). Rendered as an image message on the user's side.
export function UserListPhoto({ title, items }: { title: string; items: string[] }) {
  return (
    <div className={s.userRow}>
      <div className={s.imageBubble} style={{ width: "13rem", minHeight: 0, transform: "rotate(0deg)" }}>
        <div
          className={caveat.className}
          style={{
            padding: "0.9rem 1rem 1.1rem 1.6rem",
            background: "repeating-linear-gradient(#fffdf6, #fffdf6 23px, #d9e4f2 24px)",
            backgroundColor: "#fffdf6",
            boxShadow: "inset 1.1rem 0 0 -1.05rem #e8a5a5",
            color: "#253a6b",
            fontSize: 21,
            lineHeight: "24px",
          }}
        >
          <p style={{ fontWeight: 600, marginBottom: 2 }}>{title}</p>
          {items.map((it) => (
            <p key={it}>{it}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

type Btn = { text: string; type?: "postback" | "link" };

export function AssistantText({
  text,
  header,
  footer,
  buttons,
  replies,
  feedback,
  onReply,
}: {
  text: string;
  header?: string;
  footer?: string;
  buttons?: Btn[];
  replies?: string[];
  feedback?: boolean;
  onReply?: (r: string) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div className={s.assistantRow}>
      <div className={s.assistantBubble}>
        {header && <div className={s.msgHeader}>{header}</div>}
        <p className={s.assistantText}>{md(text)}</p>
        {footer && <div className={s.msgFooter}>{footer}</div>}
      </div>
      {buttons && buttons.length > 0 && (
        <div className={s.buttons}>
          {buttons.map((b, i) =>
            b.type === "link" ? (
              <a key={i} className={s.msgButton} href="#" onClick={(e) => e.preventDefault()}>
                {b.text}
                <Icon name="arrow_forward" className={s.msgButtonArrow} />
              </a>
            ) : (
              <button key={i} type="button" className={s.msgButton} aria-pressed={selected === i} onClick={() => setSelected(i)}>
                {b.text}
              </button>
            ),
          )}
        </div>
      )}
      {replies && replies.length > 0 && <InlineChips replies={replies} onReply={onReply} />}
      {feedback && <Feedback />}
    </div>
  );
}

export function InlineChips({ replies, onReply }: { replies: string[]; onReply?: (r: string) => void }) {
  return (
    <div className={s.chips}>
      {replies.map((r) => (
        <button key={r} type="button" className={s.chip} onClick={() => onReply?.(r)}>
          {r}
        </button>
      ))}
    </div>
  );
}

export function QuickRepliesBar({ replies, onReply }: { replies: string[]; onReply?: (r: string) => void }) {
  return (
    <div className={s.quickBar}>
      {replies.map((r) => (
        <button key={r} type="button" className={s.chip} onClick={() => onReply?.(r)}>
          {r}
        </button>
      ))}
    </div>
  );
}

export function WelcomeVertical({ text, replies, onReply, tone }: { text: string; replies: string[]; onReply?: (r: string) => void; tone?: AvatarTone }) {
  return (
    <div className={s.welcome}>
      <Avatar className={s.welcomeImage} tone={tone} />
      <div className={s.assistantBubble}>
        <p className={s.assistantText} style={{ padding: 0, whiteSpace: "pre-line" }}>
          {md(text)}
        </p>
      </div>
      <div className={s.chips}>
        {replies.map((r) => (
          <button key={r} type="button" className={s.chip} onClick={() => onReply?.(r)}>
            {r}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Feedback({ initial = null }: { initial?: "up" | "down" | null }) {
  const t = useT();
  const [v, setV] = useState<"up" | "down" | null>(initial);
  return (
    <div className={s.feedback} role="group" aria-label={t.rate}>
      <button type="button" className={s.feedbackBtn} aria-pressed={v === "up"} onClick={() => setV(v === "up" ? null : "up")} aria-label="Good response">
        <Icon name="thumb_up" />
      </button>
      <button type="button" className={s.feedbackBtn} aria-pressed={v === "down"} onClick={() => setV(v === "down" ? null : "down")} aria-label="Bad response">
        <Icon name="thumb_down" />
      </button>
    </div>
  );
}

export function TypingDots() {
  return (
    <div className={s.writingLoader}>
      <span className={s.dotLoader} />
    </div>
  );
}

export function Spinner({ small }: { small?: boolean }) {
  return small ? (
    <span className={s.spinnerSmall} />
  ) : (
    <div className={s.loader}>
      <span className={s.spinner} />
    </div>
  );
}

/* ---------------- Voice ---------------- */

// Deterministic pseudo-amplitudes so the waveform looks like real speech.
const AMPS = Array.from({ length: 36 }, (_, i) => {
  const v = Math.abs(Math.sin(i * 1.7) * 0.6 + Math.sin(i * 0.45) * 0.4);
  return 0.15 + v * 0.85;
});

function Waveform({ progress = 0 }: { progress?: number }) {
  return (
    <div className={s.waveform}>
      {AMPS.map((a, i) => (
        <span key={i} className={`${s.waveBar} ${i / AMPS.length < progress ? s.waveBarPlayed : ""}`} style={{ height: `${Math.round(a * 1000) / 10}%` }} />
      ))}
    </div>
  );
}

export function VoicePlayer({ seconds = 14, progress: initial = 0 }: { seconds?: number; progress?: number }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={s.voice}>
      <button type="button" className={s.playBtn} onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause" : "Play"}>
        <Icon name={playing ? "pause" : "play_arrow"} filled />
      </button>
      <Waveform progress={playing ? 0.45 : initial} />
      <span className={s.waveTimer}>0:{String(seconds).padStart(2, "0")}</span>
    </div>
  );
}

export function WaveformRecorder() {
  return (
    <div className={s.voice} style={{ width: "100%" }}>
      <Waveform progress={1} />
      <span className={s.waveTimer}>0:07</span>
      <button type="button" className={s.waveCancel} aria-label="Cancel">
        <Icon name="close" />
      </button>
    </div>
  );
}

/* ---------------- Media ---------------- */

export function AssistantImage({ caption, loading, background }: { caption?: string; loading?: boolean; background?: string }) {
  return (
    <div className={s.assistantRow}>
      <div className={s.mediaBubble} style={{ width: "16rem" }}>
        <div className={s.imageBubble}>
          {loading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "4rem", padding: "1rem" }}>
              <Spinner small />
            </div>
          ) : (
            <div style={{ aspectRatio: "4 / 3", background: background ?? "linear-gradient(135deg, #f6d9b8 0%, #f3b98a 45%, #d9825b 100%)" }} />
          )}
          {caption && !loading && <div className={s.imageCaption}>{caption}</div>}
        </div>
      </div>
    </div>
  );
}

export function AssistantVideo({ caption }: { caption?: string }) {
  return (
    <div className={s.assistantRow}>
      <div className={s.mediaBubble} style={{ width: "16rem" }}>
        <div className={s.videoBubble}>
          <div style={{ position: "relative", aspectRatio: "16 / 9", background: "linear-gradient(135deg, #1f2a44 0%, #3a4d7a 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ display: "flex", width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.9)", alignItems: "center", justifyContent: "center", color: "#111" }}>
              <Icon name="play_arrow" filled style={{ fontSize: 28 }} />
            </span>
          </div>
          {caption && <div className={s.videoCaption}>{caption}</div>}
        </div>
      </div>
    </div>
  );
}

export function Attachment({ name }: { name: string }) {
  return (
    <div className={s.attachment}>
      <Icon name="description" className={s.attachmentIcon} />
      <span className={s.attachmentName}>{name}</span>
    </div>
  );
}

/* ---------------- Products ---------------- */

export type Product = {
  name: string;
  price: number;
  salePrice?: number;
  subunits?: number; // e.g. 12 pieces per box
  unitName: string; // "box" / "caja"
  subunitName?: string; // "piece" / "pieza"
  unitsAdded?: number;
  subunitsAdded?: number;
  inCart?: boolean;
  image?: string; // CSS background (the SDK falls back to a striped placeholder)
};

export function Price({ price, salePrice, perSubunit }: { price: number; salePrice?: number; perSubunit?: number }) {
  const money = useMoney();
  const sale = salePrice !== undefined;
  return (
    <div className={s.priceRow}>
      <span className={s.pill}>
        <span className={`${s.priceMain} ${sale ? s.priceSale : ""}`}>{money(sale ? salePrice! : price)}</span>
        {sale && <span className={s.priceStrike}>{money(price)}</span>}
      </span>
      {perSubunit !== undefined && <span className={s.perSubunit}>{money(perSubunit)}</span>}
    </div>
  );
}

export function NumericInput({ value, unitName, onChange, min = 0 }: { value: number; unitName: string; onChange: (v: number) => void; min?: number }) {
  const lang = useLang();
  return (
    <div className={s.numeric}>
      <button type="button" className={s.numericBtn} aria-label="Decrease" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
        &minus;
      </button>
      <span className={s.numericValue}>
        {value} {plural(value, unitName, lang)}
      </span>
      <button type="button" className={s.numericBtn} aria-label="Increase" onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}

export type CartState = "not-added" | "in-cart" | "modified" | "loading";

export function ProductCard({
  product,
  layout = "horizontal",
  forceState,
}: {
  product: Product;
  layout?: "horizontal" | "vertical";
  forceState?: CartState;
}) {
  const t = useT();
  const lang = useLang();
  const [units, setUnits] = useState(product.unitsAdded ?? 0);
  const [subs, setSubs] = useState(product.subunitsAdded ?? 0);
  const [state, setState] = useState<CartState>(product.inCart ? "in-cart" : "not-added");
  const shown = forceState ?? state;
  const per = product.subunits ? (product.salePrice ?? product.price) / product.subunits : undefined;

  const change = (fn: (v: number) => void) => (v: number) => {
    fn(v);
    if (state === "in-cart") setState("modified");
  };
  const onCart = () => {
    if (shown === "in-cart" || shown === "loading") return;
    setState("loading");
    setTimeout(() => setState("in-cart"), 900);
  };

  return (
    <div className={`${s.card} ${layout === "horizontal" ? s.cardHorizontal : s.cardVertical}`}>
      {/* Real product images sit on the card itself; only the placeholder gets the gray well. */}
      <div className={s.imageWrap} style={product.image ? { background: "transparent" } : undefined}>
        {product.image ? <div style={{ width: "100%", height: "100%", minHeight: "5rem", background: product.image }} /> : <div className={s.placeholder} />}
      </div>
      <div className={s.info}>
        <div className={s.productTitle}>{product.name}</div>
        {product.subunitName && product.subunits && (
          <div className={s.subunits}>
            {product.subunits} {plural(product.subunits, product.subunitName, lang)}
          </div>
        )}
        <Price price={product.price} salePrice={product.salePrice} perSubunit={per} />
        <div className={s.quantities}>
          <NumericInput value={units} unitName={product.unitName} onChange={change(setUnits)} />
          {product.subunitName && <NumericInput value={subs} unitName={product.subunitName} onChange={change(setSubs)} />}
        </div>
        <button
          type="button"
          className={`${s.cartButton} ${shown === "in-cart" ? s.cartButtonInCart : ""} ${shown === "loading" ? s.loading : ""}`}
          onClick={onCart}
        >
          {shown === "in-cart" && <Icon name="check" />}
          {shown === "in-cart" ? t.inCart : shown === "modified" ? t.updateCart : t.addToCart}
        </button>
      </div>
    </div>
  );
}

const COLLAPSED_MAX_ITEMS = 3;

export function ProductList({ products, direction = "vertical" }: { products: Product[]; direction?: "vertical" | "horizontal" }) {
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  const overflow = products.length > COLLAPSED_MAX_ITEMS;
  const visible = overflow && !expanded ? products.slice(0, COLLAPSED_MAX_ITEMS) : products;
  return (
    <div className={`${s.productList} ${direction === "vertical" ? s.productListVertical : s.productListHorizontal}`}>
      {visible.map((p) => (
        <div key={p.name} className={s.productItem}>
          {/* Vertical lists use horizontal cards and vice versa, like the SDK */}
          <ProductCard product={p} layout={direction === "vertical" ? "horizontal" : "vertical"} />
        </div>
      ))}
      {overflow && (
        <button type="button" className={s.expand} onClick={() => setExpanded(!expanded)}>
          {expanded ? t.showLess : t.showMore}
        </button>
      )}
    </div>
  );
}

export function AssistantProducts({ text, products, direction = "vertical" }: { text?: string; products: Product[]; direction?: "vertical" | "horizontal" }) {
  return (
    <div className={s.assistantRow}>
      {text && (
        <div className={s.assistantBubble} style={{ marginBottom: "0.75rem" }}>
          <p className={s.assistantText}>{md(text)}</p>
        </div>
      )}
      <div className={s.productBubble}>
        <ProductList products={products} direction={direction} />
      </div>
    </div>
  );
}

export function ProductConfirmation({
  title,
  body,
  button,
  footer,
  clicked: initial = false,
}: {
  title: string;
  body: string;
  button: string;
  footer?: string;
  clicked?: boolean;
}) {
  const [state, setState] = useState<"idle" | "loading" | "clicked">(initial ? "clicked" : "idle");
  return (
    <div className={s.assistantRow}>
      <div className={s.confirm}>
        <div className={s.confirmTitle}>{title}</div>
        <div className={s.confirmBody}>{body}</div>
        <button
          type="button"
          className={`${s.confirmButton} ${state === "clicked" ? s.confirmButtonClicked : ""} ${state === "loading" ? s.loading : ""}`}
          onClick={() => {
            if (state !== "idle") return;
            setState("loading");
            setTimeout(() => setState("clicked"), 900);
          }}
        >
          {state === "clicked" && <Icon name="check" />}
          {button}
        </button>
        {state === "clicked" && footer && (
          <button type="button" className={s.confirmFooter}>
            {footer}
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------- Footer ---------------- */

export function ChatFooter({
  hideAttachment,
  hideVoice,
  recording,
  initialText = "",
}: {
  hideAttachment?: boolean;
  hideVoice?: boolean;
  recording?: boolean;
  initialText?: string;
}) {
  const t = useT();
  const [text, setText] = useState(initialText);
  const showSend = text.length > 0 || recording || hideVoice;
  const icon = showSend ? "send" : "mic";
  return (
    <footer className={s.footer}>
      <form
        className={s.form}
        onSubmit={(e) => {
          e.preventDefault();
          setText("");
        }}
      >
        <div className={s.inputBox}>
          {recording ? (
            <WaveformRecorder />
          ) : (
            <>
              <input className={s.input} placeholder={t.placeholder} value={text} onChange={(e) => setText(e.target.value)} />
              {!hideAttachment && (
                <button type="button" className={s.attachBtn} aria-label="Attach">
                  <Icon name="add" />
                </button>
              )}
            </>
          )}
        </div>
        <button type="submit" className={s.actionBtn} aria-label={icon === "send" ? "Send" : "Record"}>
          <span key={icon} className={s.iconSwap}>
            <Icon name={icon} />
          </span>
        </button>
      </form>
    </footer>
  );
}
