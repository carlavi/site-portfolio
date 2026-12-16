import Image from "next/image";
import { Navbar } from "@/components/navbar";
import { IOSPointer } from "@/components/ios-pointer";
import { HeroTitleDemo } from "@/components/hero-title-demo";
import { ScreenSwap } from "@/components/screen-swap";
import { ReveriToggle } from "@/components/reveri-toggle";
import { HoverRevealTile } from "@/components/hover-reveal-tile";
import { CareCardsCarousel } from "@/components/care-cards-carousel";
import { ChatGalleryPreview } from "@/components/chat-gallery-preview";
import { PillLink } from "@/components/pill-link";
import { NotionIcon } from "@/components/notion-icon";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { GlassExploration } from "@/components/glass-exploration";
import { AgentBuilderDiagram } from "@/components/agent-builder-diagram";
import { ProjectGallery } from "@/components/project-gallery";
import { RotatingLines } from "@/components/rotating-lines";
import { HelloTitleDemo } from "@/components/sdk/hello-title-demo";
import { PipaOrb } from "@/components/sdk/pipa-orb";
import { HeroConversation, HeroProductLists } from "@/components/sdk/hero-explorations";
import { visibleProjects as projects } from "@/lib/projects";
import { CASE_STUDY_WIDTH, HOME_WIDTH } from "@/lib/layout";

// Hidden playground — not linked from nav. Test animations/transitions here
// before porting them into a real case study or Home.
export default function Playground() {
  return (
    <div className="relative flex-1 flex flex-col cursor-none [&_*]:cursor-none!" style={{ color: "var(--foreground)" }}>
      <IOSPointer />
      <div className="px-4 md:px-12">
        <div className={`${CASE_STUDY_WIDTH} mx-auto`}>
          <Navbar />
        </div>
      </div>
      <main className="relative z-10 flex-1 flex flex-col items-center gap-20 py-16 md:py-20">
        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-6 px-4`}>
          <h2 className="text-sm text-muted-foreground/70 text-center">PIPA: avatar orb (tamaños y en el header del chat)</h2>
          <div className="flex w-full flex-col items-center gap-10 rounded-[24px] px-8 py-12" style={{ background: "#FFFCF8", boxShadow: "inset 0 0 0 1px #E8DCCB" }}>
            <div className="flex items-end gap-10">
              {[160, 96, 48, 32].map((size) => (
                <div key={size} className="flex flex-col items-center gap-3">
                  <PipaOrb style={{ width: size }} />
                  <span className="text-[12px]" style={{ color: "#71685E" }}>{size}px</span>
                </div>
              ))}
            </div>
            <div className="flex w-[380px] max-w-full items-center gap-3 rounded-[20px] px-4 py-3" style={{ background: "#F6F1E8", boxShadow: "inset 0 -1px 0 #E8DCCB", color: "#24221F" }}>
              <PipaOrb style={{ width: 44 }} />
              <div className="flex flex-col leading-tight">
                <span className="text-[18px] font-bold">PIPA</span>
                <span className="text-[12px]" style={{ color: "#71685E" }}>By <b>Yalo</b></span>
              </div>
            </div>
          </div>
        </section>
        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-6 px-4`}>
          <h2 className="text-sm text-muted-foreground/70 text-center">Yalo Chat SDK hero · v1: conversación en un marco de vidrio</h2>
          <HeroConversation />
        </section>
        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-6 px-4`}>
          <h2 className="text-sm text-muted-foreground/70 text-center">Yalo Chat SDK hero · v2: 3 product lists, los productos van cambiando</h2>
          <HeroProductLists />
        </section>
        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-6 px-4`}>
          <h2 className="text-sm text-muted-foreground/70 text-center">
            Chat SDK Overview: el título llega como mensaje y se transforma en el h1
          </h2>
          <HelloTitleDemo />
        </section>
        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-6 px-4`}>
          <h2 className="text-sm text-muted-foreground/70 text-center">
            Case study header: fecha y rol en una sola línea, crossfade suave (~6.5 s por línea)
          </h2>
          <div className="flex flex-col items-center text-center">
            <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-foreground">YaloCode</p>
            <h1 className="mt-2 text-2xl font-bold leading-snug tracking-[-0.02em] text-foreground md:text-[28px]">Making everyone a builder</h1>
            <RotatingLines lines={["February 2026 - July 2026", "Senior Product Designer"]} className="mt-3 text-sm text-muted-foreground" />
            <span className="mt-8 h-px w-16 bg-foreground/25" aria-hidden />
          </div>
        </section>
        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-4 px-4`}>
          <h2 className="text-sm text-muted-foreground/70 text-center">
            YaloCode mobile — industry selection (para mockup). Pantalla completa: /yalocode-ui/mobile-industry
          </h2>
          <iframe
            src="/yalocode-ui/mobile-industry"
            title="YaloCode mobile industry selection"
            width={390}
            height={844}
            className="rounded-[2.5rem] border border-black/10 bg-white shadow-xl"
          />
        </section>
        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col gap-6 px-4`}>
          <h2 className="text-sm text-muted-foreground/70 text-center">Exploración — Apple glass</h2>
          <GlassExploration />
        </section>
        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-6 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">YaloCode — Agent Builder skill diagram</h2>
          <AgentBuilderDiagram />
        </section>
        <section className="w-full overflow-x-clip px-4 md:px-12">
          <div className={`${HOME_WIDTH} mx-auto flex flex-col gap-6`}>
            <h2 className="text-sm text-muted-foreground/70 text-center">
              Home grid — cards &ldquo;aterrizan&rdquo; al hacer scroll + hover con sombra (estilo shopify.design)
            </h2>
            <ProjectGallery projects={projects} motion="land" />
          </div>
        </section>
        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-6 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">Home hero title — blur-in on load + periodic shimmer</h2>
          <HeroTitleDemo
            label="A · Sutil (shimmer cada 10s)"
            lines={["Making complex things", "feel simple."]}
            className="font-semibold tracking-[-0.04em] leading-[1.1] text-[clamp(1.375rem,4.5vw,3.5rem)] text-center"
            stagger={70}
            blur={8}
            duration={800}
            shimmerEvery={10}
            shimmerStrength={0.35}
          />
          <HeroTitleDemo
            label="B · Balanceado — recomendado (shimmer cada 8s)"
            lines={["Making complex things", "feel simple."]}
            className="font-semibold tracking-[-0.04em] leading-[1.1] text-[clamp(1.375rem,4.5vw,3.5rem)] text-center"
            stagger={90}
            blur={10}
            duration={900}
            shimmerEvery={8}
            shimmerStrength={0.5}
          />
          <HeroTitleDemo
            label="C · Marcado (shimmer cada 6s)"
            lines={["Making complex things", "feel simple."]}
            className="font-semibold tracking-[-0.04em] leading-[1.1] text-[clamp(1.375rem,4.5vw,3.5rem)] text-center"
            stagger={120}
            blur={14}
            duration={1100}
            shimmerEvery={6}
            shimmerStrength={0.7}
          />
        </section>

        <section className="flex flex-col items-center gap-10">
          <h1 className="text-3xl font-bold">Playground</h1>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button
              data-magnetic
              className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background"
            >
              Hover me
            </button>
            <a
              data-magnetic
              href="#"
              className="rounded-2xl border border-border px-6 py-8 text-sm text-muted-foreground"
            >
              A link
            </a>
            <div
              data-magnetic
              className="flex h-24 w-40 items-center justify-center rounded-2xl bg-secondary text-sm text-muted-foreground"
            >
              Card-shaped target
            </div>
          </div>
        </section>

        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-10 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">Reveri — beacon breathing + shimmer text</h2>
          <div className="relative w-full rounded-2xl overflow-hidden aspect-[16/9] bg-black dark">
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
              <div className="relative w-1/2 aspect-[882/497] animate-breathe-soft">
                <Image src="/images/reveri-ai-sessions/beacon-bg.svg" alt="" fill className="object-contain" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-[29%] aspect-square animate-breathe">
                    <Image src="/images/reveri-ai-sessions/Beacon.svg" alt="Beacon" fill className="object-contain" />
                  </div>
                </div>
              </div>
              <p className="text-shimmer text-sm font-light">The Dr. is on his way...</p>
            </div>
          </div>
        </section>

        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-10 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">Reveri — Talk/Listen toggle (autoloop)</h2>
          <div className="relative flex w-full items-center justify-center rounded-2xl overflow-hidden aspect-[16/9] p-8" style={{ backgroundColor: "#1B1430" }}>
            <ReveriToggle />
          </div>
        </section>

        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-10 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">Reveri — pain chart (Lottie, footnote removed)</h2>
          <div className="relative w-full max-w-sm rounded-2xl overflow-hidden aspect-[7/8]" style={{ backgroundColor: "#1C1C1E" }}>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative h-[85%] w-[85%]">
                <DotLottieReact
                  src="/images/reveri-ai-sessions/reveri-vs-painkillers.lottie"
                  loop
                  autoplay
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            </div>
          </div>
        </section>

        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-10 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">Reveri — wellness score (png, on #000000)</h2>
          <div className="relative flex w-full max-w-sm items-center justify-center rounded-2xl overflow-hidden aspect-[7/8] p-4" style={{ backgroundColor: "#000000" }}>
            <div className="relative h-full w-full">
              <Image src="/images/reveri-ai-sessions/wellness-score.png" alt="Wellness / pain relief score ring" fill className="object-contain" />
            </div>
          </div>
        </section>

        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-10 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">Helia — hover video → sun/wordmark (desktop only)</h2>
          <div className="group relative w-full rounded-2xl overflow-hidden bg-secondary aspect-square sm:aspect-[16/9]">
            <HoverRevealTile
              video="/images/helia/cover.webm"
              alt="Helia"
              sun="/images/helia/helia-sun.svg"
              wordmark="/images/helia/helia-black.svg"
              wordmarkMobile="/images/helia/helia-white.svg"
            />
          </div>
        </section>

        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-10 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">Helia — care cards carousel (auto-scroll, centered card pulses)</h2>
          {/* Same grid-cols-2 gap-4 the real frame-pair row uses — rendering
              only one child per row sizes it to the true production column
              width/height (aspect-[7/8]). */}
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="aspect-[7/8] w-full">
              <CareCardsCarousel />
            </div>
          </div>
        </section>

        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-10 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">Helia — pill link (Notion icon, green wash, neutral text)</h2>
          <PillLink href="#" external={false} accent="#577A4D" icon={<NotionIcon />}>
            Read the full write-up on Notion
          </PillLink>
        </section>

        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-10 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">Nubank — purple pair, screen swap variants (real size)</h2>
          {/* Same grid-cols-2 gap-4 the real frame-pair row uses — rendering only
              one child per row sizes it to the true production column width. */}
          {(["fade-lift", "slide", "zoom"] as const).map((variant) => (
            <div key={variant} className="flex w-full flex-col items-center gap-3">
              <p className="text-xs text-muted-foreground/60">{variant}</p>
              <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
                <ScreenSwap
                  variant={variant}
                  screens={[
                    { src: "/images/nubank/pago-minimo.png", alt: "Credit card payment amount screen — \"¿Cuánto quieres pagar?\"" },
                    { src: "/images/nubank/Intereses.png", alt: "Interest-avoidance tip screen — \"¡Estás evitando pagar intereses!\"" },
                  ]}
                />
              </div>
            </div>
          ))}
        </section>

        <section className={`w-full ${CASE_STUDY_WIDTH} mx-auto flex flex-col items-center gap-10 px-4`}>
          <h2 className="text-sm text-muted-foreground/70">YaloCode — Chat Gallery</h2>
          <div className="w-full">
            <ChatGalleryPreview />
          </div>
        </section>
      </main>
    </div>
  );
}
