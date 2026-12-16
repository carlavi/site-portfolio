import Link from "next/link";
import Image from "next/image";
import { FadeUp } from "@/components/fade-up";
import { LandIn } from "@/components/land-in";
import { ReveriToggle } from "@/components/reveri-toggle";
import { HeroConversation } from "@/components/sdk/hero-explorations";
import { type Project } from "@/lib/projects";

function Tile({ project, aspect, lift = false }: { project: Project; aspect: string; lift?: boolean }) {
  const { hero, heroLayers, homeThumb, homeBadge, homeCustom, homeVideoScale, homeCardBg, pageTheme, homeCardTransparent } = project;
  const media = homeThumb ?? hero;
  const isVideo = media?.endsWith(".webm") || media?.endsWith(".mp4");
  const isDark = pageTheme === "dark";

  return (
    <Link href={`/projects/${project.slug}`} className="group block flex-1">
      <div
        className={`relative ${aspect} ${isDark || homeCardTransparent ? "" : "bg-secondary"} rounded-2xl overflow-hidden ${lift ? "card-lift" : ""}`}
        style={isDark ? { backgroundColor: "#141414" } : homeCardBg ? { backgroundColor: homeCardBg } : homeCardTransparent ? { backgroundColor: "#f1f1f1" } : undefined}
      >
        {homeCustom ? (
          <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: homeCustom.bg }}>
            {homeCustom.component === "sdk-cover" ? <HeroConversation cover /> : <ReveriToggle />}
          </div>
        ) : heroLayers && !homeThumb ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-[91%] aspect-[882/497] animate-breathe-soft">
              <Image src={heroLayers.bg} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-contain" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-[29%] aspect-square animate-breathe">
                  <Image src={heroLayers.fg} alt={project.name} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-contain" />
                </div>
              </div>
            </div>
          </div>
        ) : media ? (
          // No hover effects on Home cards — media just plays/sits as is.
          isVideo ? (
            <video
              src={media}
              className={`absolute inset-0 w-full h-full object-cover ${homeVideoScale ? "" : "sm:scale-[1.15]"}`}
              style={homeVideoScale ? { transform: `scale(${homeVideoScale})` } : undefined}
              autoPlay
              loop
              muted
              playsInline
            />
          ) : homeCardTransparent ? (
            // Transparent mockup (e.g. a phone/laptop PNG): shrunk and
            // contained so it's never cropped.
            <div className="absolute inset-0 scale-[0.8625]">
              <Image src={media} alt={project.name} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-contain" />
            </div>
          ) : (
            <Image src={media} alt={project.name} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
          )
        ) : null}
        {homeBadge && (
          <div className="absolute inset-0 z-10 flex items-center justify-end pr-[15px] pointer-events-none">
            <div
              className="relative w-[34%] aspect-[166/62] animate-fade-pulse"
              style={{ filter: "drop-shadow(0 4px 12px rgba(0, 0, 0, 0.25))" }}
            >
              <Image src={homeBadge} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-contain" />
            </div>
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="text-lg font-medium text-foreground">{project.title}</p>
      </div>
    </Link>
  );
}

// Regular grid: every card the same size, two per row, so each project's work
// has room to read.
const ASPECT = "aspect-[5/4]";
const COLUMNS = 2;

export function ProjectGallery({
  projects,
  motion = "fade",
}: {
  projects: Project[];
  // "land": shopify.design-style reveal (cards settle from enlarged/below) + springy hover lift. Prototyped in /playground.
  motion?: "fade" | "land";
}) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8">
      {projects.map((project, i) => {
        const c = i % COLUMNS;
        const firstRow = i < COLUMNS;
        return motion === "land" ? (
          <LandIn
            key={project.slug}
            immediate={firstRow}
            delay={firstRow ? 200 + c * 60 : c * 60}
            seed={c * 7 + Math.floor(i / COLUMNS) * 13}
            className="min-w-0"
          >
            <Tile project={project} aspect={ASPECT} lift />
          </LandIn>
        ) : (
          <FadeUp
            key={project.slug}
            // First row peeks above the fold, so it plays right after the hero on load;
            // the rest rise in on scroll, staggered by column.
            immediate={firstRow}
            delay={firstRow ? 200 + c * 80 : c * 80}
            offset={firstRow ? 16 : 40}
            duration={firstRow ? 0.5 : 0.7}
            className="min-w-0"
          >
            <Tile project={project} aspect={ASPECT} />
          </FadeUp>
        );
      })}
    </div>
  );
}
