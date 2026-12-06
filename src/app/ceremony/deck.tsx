"use client";

import { CSSProperties, ReactNode, useId } from "react";
import Image from "next/image";
import { PacketShadow } from "../components/PacketPage";
import { prizeCards, type PrizeCardData } from "../components/prize-card/prizes";
import { CEREMONY_LABEL, community, honorableMentions, presenters, winners, type Project } from "./slides";
import "./ceremony.css";

// The deck is one 16:9 stage. Every size inside it is in cqw (1% of the
// stage's width), so the same frame renders on the shared screen, a
// projector, or as a thumbnail in the presenter window.

const display: CSSProperties = { fontFamily: "var(--font-sauce-tm)", letterSpacing: "0.04em" };
const label = "font-bold font-stretch-condensed uppercase tracking-[0.06em]";
const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

export type Slide = {
  /** Printed on the packet's foot band. */
  band: string;
  /** How many key presses the slide takes; each step after 0 reveals more. */
  steps?: number;
  /** What each step shows, for the presenter window. */
  stepLabels?: string[];
  /** Speaker notes for the presenter window. Never shown on stage. */
  notes?: string;
  /** Steps that peel a sealed packet open, which plays the peel sound. */
  peels?: number[];
  render: (step: number) => ReactNode;
};

function prize(key: string): PrizeCardData {
  return prizeCards.find((p) => p.key === key)!;
}

const sats = (n: number) => n.toLocaleString("en-US");

function buildSlides(): Slide[] {
  const prizeSlides: Slide[] = winners.flatMap((w, i): Slide[] => {
    const band = `Prize ${i + 1} of ${winners.length}`;
    const p = prize(w.prize);
    const notes = `${p.title}: ${w.project.name}, ${sats(w.sats)} sats. Paste ${w.project.site} in the chat after the reveal.`;
    // The troll: the Golden Nut stops on "And the winner is", cuts to the
    // sponsors, then comes back to the same screen, a drumroll, the winner
    // filling the stage, and finally their card.
    if (w.prize === "golden") {
      return [
        {
          band,
          notes: "Build it up, then cut away to the sponsors.",
          stepLabels: ["Golden Nut, and the winner is"],
          render: () => <PrizeSlide prize={p} winner={w} stage="tease" />,
        },
        {
          band: "A word from our sponsors",
          steps: 2,
          stepLabels: ["But first", "Our sponsors"],
          notes: `OpenCash: 400,000 sats into the pool. Nodesignal: 400,000 sats for the Value4Value track. ${community.donors} community donations added ${sats(community.sats)} sats.`,
          render: (step) => <SponsorsSlide step={step} />,
        },
        {
          band,
          steps: 4,
          stepLabels: ["Golden Nut, and the winner is", "Drumroll", `${w.project.name} fills the stage`, `${w.project.name} card`],
          peels: [2],
          notes,
          render: (step) =>
            step === 2 ? (
              <FinaleSlide prize={p} winner={w} />
            ) : (
              <PrizeSlide prize={p} winner={w} stage={(["tease", "drumroll", "tease", "revealed"] as const)[step]} />
            ),
        },
      ];
    }
    return [
      {
        band,
        steps: 2,
        stepLabels: [`${p.title}, sealed`, `${w.project.name} revealed`],
        peels: [1],
        notes,
        render: (step) => <PrizeSlide prize={p} winner={w} stage={step > 0 ? "revealed" : "tease"} />,
      },
    ];
  });

  return [
    { band: "Award ceremony", stepLabels: ["Title"], notes: "Welcome everyone. Demos first, then honorable mentions, then the five prizes.", render: () => <TitleSlide /> },
    { band: "Tonight", stepLabels: ["Agenda"], render: () => <AgendaSlide /> },
    { band: "Show and tell", stepLabels: ["The demos"], render: () => <ShowAndTellSlide /> },
    ...presenters.map((p, i) => ({
      band: `Show and tell, ${i + 1} of ${presenters.length}`,
      stepLabels: [`Now presenting ${p.name}`],
      notes: `Hand over to ${p.name}. Paste ${p.site} in the chat.`,
      render: () => <PresenterSlide index={i} />,
    })),
    {
      band: "Honorable mentions",
      steps: honorableMentions.length + 1,
      stepLabels: ["Four sealed packets", ...honorableMentions.map((m) => m.name)],
      peels: honorableMentions.map((_, i) => i + 1),
      notes: "One press per project.",
      render: (step) => <MentionsSlide shown={step} />,
    },
    ...prizeSlides,
    { band: "The winners", stepLabels: ["All five winners"], render: () => <RecapSlide /> },
    { band: "Thank you", stepLabels: ["Thank you"], render: () => <ClosingSlide /> },
  ];
}

export const slides = buildSlides();
/** Every key press is one frame: a slide, or one step of a slide's reveal. */
export const frames = slides.flatMap((slide, s) => Array.from({ length: slide.steps ?? 1 }, (_, step) => ({ s, step })));

export function describeFrame(frame: number) {
  const f = frames[frame];
  if (!f) return "End of the deck";
  const slide = slides[f.s];
  return slide.stepLabels?.[f.step] ?? slide.band;
}

/** The whole packet for one frame, sized to its container's width. */
export function Stage({ frame }: { frame: number }) {
  const { s, step } = frames[frame];
  const slide = slides[s];
  return (
    <div className="relative aspect-video w-full" style={{ containerType: "inline-size" }}>
      <div className="absolute inset-[3.2cqw]">
        <PacketShadow />
        <div className="packet-edge relative h-full bg-bark p-[0.3cqw]" style={{ "--tooth": "1.8cqw" } as CSSProperties}>
          <div className="packet-edge flex h-full flex-col bg-cream-deep text-bark">
            {/* key forces the entrance animation to replay on each slide */}
            <section key={s} aria-live="polite" className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-[6cqw] pt-[2cqw] text-center">
              {slide.render(step)}
            </section>
            <div className={`flex items-center justify-between bg-bark px-[3cqw] py-[0.9cqw] text-[1.5cqw] text-cream-deep ${label}`}>
              <p>{slide.band}</p>
              <p className="tabular-nums">
                {s + 1} / {slides.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Slides */

function TitleSlide() {
  return (
    <>
      <FoilWord finish="gold" size={11}>
        NUT
        <br />
        NOVEMBER
      </FoilWord>
      <p className="mt-[2.6cqw] text-[3.4cqw] font-bold font-stretch-condensed uppercase tracking-[0.05em] text-pumpkin animate-slide-up-delay">
        Award ceremony
      </p>
      <p className="mt-[0.6cqw] text-[2.2cqw] font-medium text-bark animate-slide-up-delay">{CEREMONY_LABEL}</p>
      <Sticker />
    </>
  );
}

function AgendaSlide() {
  const items = [
    ["Show and tell", `${presenters.length} builders demo what they made`],
    ["Honorable mentions", `${honorableMentions.length} projects we loved`],
    ["The winners", `${winners.length} prizes, from Freshly Minted to the Golden Nut`],
  ];
  return (
    <>
      <Heading>Tonight</Heading>
      <ol className="mt-[3.4cqw] w-full max-w-[74cqw] text-left">
        {items.map(([title, note], i) => (
          <li key={title} className="flex items-baseline gap-[2.4cqw] border-t-[0.3cqw] border-bark py-[1.4cqw] last:border-b-[0.3cqw]">
            <span className="w-[4cqw] text-[3.6cqw] font-extrabold font-stretch-expanded text-pumpkin tabular-nums">{i + 1}</span>
            <span className="whitespace-nowrap text-[3cqw] font-bold">{title}</span>
            <span className="ml-auto whitespace-nowrap text-[2cqw] text-bark/85">{note}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

/** Opens on four sealed packets; each key press peels the next one open. */
function MentionsSlide({ shown }: { shown: number }) {
  return (
    <>
      <Heading>Honorable mentions</Heading>
      {/* Fixed height, so opening a packet never moves the heading */}
      <ul className="mt-[2.6cqw] grid h-[25cqw] w-full grid-cols-4 items-start gap-[1.8cqw] text-left">
        {honorableMentions.map((m, i) => (
          <li key={m.name}>
            <Packet project={i < shown ? m : null} tilt={i % 2 ? 1 : -1} />
            {i < shown && (
              <div className="animate-slide-up-delay">
                <p className="mt-[1.4cqw] whitespace-nowrap text-[2cqw] font-bold leading-tight">{m.name}</p>
                <p className="mt-[0.3cqw] text-[1.8cqw] leading-snug text-bark/85">{m.tagline}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

type Moment = "tease" | "drumroll" | "revealed";

function PrizeSlide({ prize, winner, stage }: { prize: PrizeCardData; winner: (typeof winners)[number]; stage: Moment }) {
  const revealed = stage === "revealed";
  const project = winner.project;
  const nameSize = project.name.length <= 8 ? 7.4 : project.name.length <= 12 ? 6.2 : 5.2;
  return (
    <>
      {/* The category steps back on the reveal so the winner leads */}
      <div className="transition-[scale,opacity] duration-700 ease-out" style={{ scale: revealed ? "0.7" : "1", opacity: revealed ? 0.55 : 1, transformOrigin: "top" }}>
        <FoilWord finish={prize.finish} size={prize.word.length > 6 ? 9 : 10}>
          {prize.word}
        </FoilWord>
      </div>

      {/* Two fixed columns, so the reveal never moves anything around it */}
      <div className="mt-[2cqw] grid w-full grid-cols-[1fr_1.1fr] items-center gap-[4cqw] text-left">
        <div className="flex h-[27cqw] flex-col justify-center">
          {revealed ? (
            <>
              <p className={`text-[2cqw] text-bark ${label}`}>{prize.title}</p>
              <p className="animate-slide-up mt-[0.8cqw] leading-[0.95] text-balance text-pumpkin" style={{ ...display, fontSize: `${nameSize}cqw` }}>
                {project.name}
              </p>
              <p className="animate-slide-up-delay mt-[1.4cqw] text-[2.1cqw] font-medium text-pretty">{project.tagline}</p>
              <p className="animate-slide-up-delay mt-[1.6cqw] flex items-baseline gap-[0.8cqw]">
                <span className="text-[3cqw] leading-none font-extrabold font-stretch-expanded tabular-nums">{sats(winner.sats)}</span>
                <span className="text-[1.8cqw] font-bold font-stretch-condensed uppercase">sats</span>
              </p>
            </>
          ) : (
            <>
              <p className="text-[3.2cqw] font-bold leading-tight">{prize.title}</p>
              <p className="mt-[0.6cqw] text-[2cqw] text-bark/85 text-pretty">{prize.blurb}</p>
              <div className="mt-[2cqw] border-t-[0.3cqw] border-bark pt-[1.6cqw]">
                {stage === "drumroll" ? (
                  <p className="ceremony-drumroll text-[5.4cqw] leading-none text-pumpkin" style={display}>
                    Drumroll
                    <span className="ceremony-dots" aria-hidden>
                      <span>.</span>
                      <span>.</span>
                      <span>.</span>
                    </span>
                  </p>
                ) : (
                  <p className={`text-[2.4cqw] text-bark ${label}`}>And the winner is</p>
                )}
              </div>
            </>
          )}
        </div>
        <Packet project={revealed ? project : null} prize={prize} tilt={1} caption drumroll={stage === "drumroll"} />
      </div>
    </>
  );
}

/** The Golden Nut's own beat: the winner fills the stage in gold foil. */
function FinaleSlide({ prize, winner }: { prize: PrizeCardData; winner: (typeof winners)[number] }) {
  return (
    <>
      <Confetti />
      <span aria-hidden className="ceremony-trophy text-[9cqw] leading-none">
        <span className="prize-reveal">🏆</span>
      </span>
      <p className={`mt-[1.4cqw] text-[2.6cqw] text-pumpkin ${label}`}>{prize.title} goes to</p>
      <div className="mt-[1.6cqw]">
        <FoilWord finish="gold" size={Math.min(17, 110 / winner.project.name.length)}>
          {winner.project.name.toUpperCase()}
        </FoilWord>
      </div>
      <p className="animate-slide-up-delay mt-[2.4cqw] text-[2.4cqw] font-medium">{winner.project.tagline}</p>
      <p className="animate-slide-up-delay mt-[1cqw] flex items-baseline gap-[0.8cqw]">
        <span className="text-[3.4cqw] leading-none font-extrabold font-stretch-expanded tabular-nums text-pumpkin">{sats(winner.sats)}</span>
        <span className="text-[2cqw] font-bold font-stretch-condensed uppercase">sats</span>
      </p>
    </>
  );
}

const sponsors = [
  {
    name: "OpenCash",
    logo: "/open-cash-logo.png",
    width: 2196,
    height: 1000,
    // A wide wordmark fills less height to match the square logo's weight
    logoHeight: "72%",
    what: "seeded the prize pool",
  },
  {
    name: "Nodesignal",
    logo: "/ceremony/nodesignal-logo.jpg",
    width: 1167,
    height: 1347,
    logoHeight: "100%",
    what: "funded the Value4Value track",
  },
];

/** Step 0 is the interruption on its own; step 1 brings in the sponsors. */
function SponsorsSlide({ step }: { step: number }) {
  if (step === 0) {
    return (
      <>
        <p className="animate-slide-up text-[11cqw] leading-[0.9] text-bark" style={display}>
          But first
        </p>
        <p className="animate-slide-up-delay mt-[2cqw] text-[3.4cqw] font-bold font-stretch-condensed uppercase tracking-[0.05em] text-pumpkin">
          A word from our sponsors
        </p>
      </>
    );
  }
  return (
    <>
      <Heading>Our sponsors</Heading>
      <ul className="mt-[2.6cqw] grid w-full max-w-[70cqw] grid-cols-2 gap-[3cqw] text-left">
        {sponsors.map((sp, i) => (
          <li key={sp.name} className="animate-slide-up" style={{ animationDelay: `${0.1 + i * 0.25}s` }}>
            <div
              className="sticker-lift flex h-[14cqw] items-center justify-center border-[0.3cqw] border-bark bg-white p-[1.6cqw]"
              style={{ rotate: `${i ? 1 : -1}deg` }}
            >
              <Image src={sp.logo} alt={sp.name} width={sp.width} height={sp.height} className="w-auto object-contain" style={{ height: sp.logoHeight }} />
            </div>
            <p className="mt-[1.6cqw] flex items-baseline gap-[0.8cqw]">
              <span className="text-[3cqw] leading-none font-extrabold font-stretch-expanded text-pumpkin tabular-nums">400,000</span>
              <span className="text-[1.8cqw] font-bold font-stretch-condensed uppercase">sats</span>
            </p>
            <p className="mt-[0.4cqw] text-[2cqw] font-medium">
              {sp.name} {sp.what}
            </p>
          </li>
        ))}
      </ul>
      <p className="animate-slide-up-delay mt-[2.4cqw] text-[2cqw] text-bark/85">
        And {community.donors} community donations zapped {sats(community.sats)} sats into the pool.
      </p>
    </>
  );
}

function RecapSlide() {
  return (
    <>
      <Heading>The winners</Heading>
      <ul className="mt-[2cqw] w-full max-w-[74cqw] text-left">
        {[...winners].reverse().map((w) => {
          const p = prize(w.prize);
          return (
            <li key={w.prize} className="flex items-center gap-[2cqw] border-t-[0.3cqw] border-bark py-[0.7cqw] last:border-b-[0.3cqw]">
              <span className="text-[2.6cqw]" aria-hidden>
                {p.reveal}
              </span>
              <span className="text-[2cqw] font-semibold text-bark/85">{p.title}</span>
              <span className="ml-auto text-[2.8cqw] font-bold">{w.project.name}</span>
              <span className="w-[13cqw] text-right text-[1.8cqw] font-bold font-stretch-expanded tabular-nums text-pumpkin">{sats(w.sats)}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ShowAndTellSlide() {
  const n = NUMBER_WORDS[presenters.length] ?? String(presenters.length);
  return (
    <>
      <Heading>Show and tell</Heading>
      <p className="mt-[1.2cqw] text-[2.2cqw] font-medium">
        {n} projects, {n.toLowerCase()} demos.
      </p>
      <ol className="mt-[3cqw] grid grid-cols-2 gap-[1.6cqw] text-left">
        {presenters.map((p, i) => (
          <li key={p.name} className="flex items-baseline gap-[1cqw] bg-bark px-[2cqw] py-[1.2cqw] text-cream-deep">
            <span className="text-[2cqw] font-extrabold font-stretch-expanded tabular-nums text-pumpkin-wash/70">{i + 1}</span>
            <span className="text-[2.4cqw] font-bold">{p.name}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

function PresenterSlide({ index }: { index: number }) {
  const p = presenters[index];
  const next = presenters[index + 1];
  return (
    <>
      <div className="grid w-full grid-cols-[1fr_1.15fr] items-center gap-[4cqw] text-left">
        <div>
          <p className={`text-[2cqw] text-pumpkin ${label}`}>Now presenting</p>
          <p className="animate-slide-up mt-[1cqw] text-[6.4cqw] leading-[0.95] text-bark text-balance" style={display}>
            {p.name}
          </p>
          <p className="mt-[2cqw] text-[2.2cqw] font-medium text-bark/85 text-pretty">{p.tagline}</p>
        </div>
        <div className="animate-slide-up-delay">
          <Shot project={p} tilt={1} caption />
        </div>
      </div>
      <p className="absolute bottom-[1.6cqw] left-[6cqw] text-[2cqw] text-bark/80">Up next: {next ? next.name : "Honorable mentions"}</p>
    </>
  );
}

function ClosingSlide() {
  return (
    <>
      <FoilWord finish="gold" size={12}>
        THANK YOU
      </FoilWord>
      <p className="mt-[2.4cqw] max-w-[36ch] text-[2.6cqw] font-medium text-balance animate-slide-up-delay">
        To every builder who shipped, every donor who grew the pool, and everyone who couldn&apos;t hold their nuts.
      </p>
      <p className={`mt-[2.4cqw] text-[2.4cqw] text-pumpkin ${label} animate-slide-up-delay`}>See you next November</p>
      <p className="mt-[0.4cqw] text-[2cqw] font-bold animate-slide-up-delay">nutnovember.org</p>
      <Sticker />
    </>
  );
}

/* Pieces */

// Confetti in the packet's colours and the prize foils'. Fewer, bigger pieces
// that fall slowly, so they survive a video call's frame rate and compression.
// Positions come from a fixed seed so every run looks the same.
const CONFETTI_COLORS = ["#B94A16", "#e6c27c", "#fbf0d4", "#c9973f", "#5C2E12", "#3fe0a0", "#ff4fa3", "#2fd8ff"];
const confettiPieces = (() => {
  let seed = 8;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 64 }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const reach = 18 + rand() * 40;
    return {
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dx: `${Math.cos(angle) * reach}cqw`,
      dy: `${Math.sin(angle) * reach * 0.6 - 12}cqw`,
      fall: `${26 + rand() * 30}cqw`,
      spin: `${(rand() - 0.5) * 900}deg`,
      delay: `${rand() * 0.3 + (i % 2) * 0.6}s`,
      duration: `${5 + rand() * 1.4}s`,
      w: `${0.9 + rand() * 0.8}cqw`,
      h: `${1.4 + rand() * 1.2}cqw`,
      round: rand() > 0.7,
    };
  });
})();

function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {confettiPieces.map((c, i) => (
        <span
          key={i}
          className="ceremony-confetti"
          style={
            {
              background: c.color,
              width: c.w,
              height: c.round ? c.w : c.h,
              borderRadius: c.round ? "50%" : "2px",
              animationDelay: c.delay,
              animationDuration: c.duration,
              "--dx": c.dx,
              "--dy": c.dy,
              "--fall": c.fall,
              "--spin": c.spin,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * A sealed seed packet over the project's picture. Closed, it shows the
 * prize's nut on dotted packet paper; given a project, it peels away to
 * reveal the picture underneath.
 */
function Packet({
  project,
  prize,
  tilt = 0,
  caption = false,
  drumroll = false,
}: {
  project: Project | null;
  prize?: PrizeCardData;
  tilt?: number;
  caption?: boolean;
  drumroll?: boolean;
}) {
  return (
    <div className="relative">
      {project && <Shot project={project} tilt={tilt} caption={caption} />}
      <div
        aria-hidden
        className={`${project ? "ceremony-peel absolute inset-x-0 top-0" : "relative"} ${drumroll ? "ceremony-shudder" : ""}`}
        style={{ rotate: `${tilt * 1.2}deg` }}
      >
        <div className="sticker-lift packet-edge relative aspect-[16/10] bg-bark p-[0.3cqw]" style={{ "--tooth": "1.4cqw" } as CSSProperties}>
          <div
            className="packet-edge flex h-full flex-col items-center justify-center gap-[0.6cqw] bg-cream"
            style={{
              backgroundImage: "radial-gradient(circle at 2px 2px, rgba(92, 46, 18, 0.18) 1.3px, transparent 0)",
              backgroundSize: "1.6cqw 1.6cqw",
            }}
          >
            <span className={`${prize ? "text-[7cqw]" : "text-[4cqw]"} leading-none`}>{drumroll ? "🥁" : (prize?.reveal ?? "🌰")}</span>
            {prize && <span className={`text-[1.6cqw] text-bark ${label}`}>Sealed</span>}
          </div>
        </div>
      </div>
      {/* Keep the caption's space while sealed, so the reveal doesn't shift */}
      {!project && caption && <p className="mt-[1.2cqw] text-[2cqw]">&nbsp;</p>}
    </div>
  );
}

/**
 * A picture of the project, printed and stuck onto the packet: bark border,
 * a slight tilt and the sticker shadow. Projects without one get a foil card
 * with their name instead.
 */
function Shot({ project, tilt = 0, caption = false }: { project: Project; tilt?: number; caption?: boolean }) {
  return (
    <figure>
      <div className="sticker-lift relative aspect-[16/10] overflow-hidden border-[0.3cqw] border-bark bg-white" style={{ rotate: `${tilt * 1.2}deg` }}>
        {project.image ? (
          <Image
            src={project.image}
            alt={`${project.name}: ${project.tagline}`}
            fill
            sizes="50vw"
            className={project.fit === "contain" ? "object-contain" : "object-cover object-top"}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-[1.4cqw] bg-cream-deep px-[3cqw] text-center">
            <FoilWord finish="swirl" size={Math.min(7, 42 / project.name.length)}>
              {project.name.toUpperCase()}
            </FoilWord>
            <span className="max-w-[28ch] text-[1.8cqw] font-medium text-bark">{project.tagline}</span>
          </div>
        )}
      </div>
      {/* One line, right-aligned: a long address runs left into the gutter */}
      {caption && <figcaption className="mt-[1.2cqw] text-right text-[2cqw] font-semibold whitespace-nowrap text-bark/85">{project.site}</figcaption>}
    </figure>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="animate-slide-up text-[7cqw] leading-[0.95] text-bark" style={display}>
      {children}
    </h2>
  );
}

/**
 * The hero's foil wordmark: letters cut out of the packet paper with a foil
 * finish behind them and one bark outline around the word. Same layering as
 * Hero and PrizeCard; the finishes live in globals.css.
 */
function FoilWord({ finish, size, children }: { finish: PrizeCardData["finish"]; size: number; children: ReactNode }) {
  const outlineId = `foil-outline-${useId().replace(/[^\w-]/g, "")}`;
  const type: CSSProperties = { ...display, fontSize: `${size}cqw`, lineHeight: 0.78, padding: "0.04em 0.12em" };
  return (
    <div className="animate-slide-up relative isolate mx-auto w-fit">
      {/* Inset a pixel so the foil never peeks past the paper at small sizes */}
      <div className="prize-holo absolute inset-px" data-finish={finish} aria-hidden>
        <span className="prize-holo-bands" />
        <span className="prize-holo-foil" />
        <span className="prize-holo-glare" />
      </div>
      <p className="relative bg-white text-black mix-blend-screen" style={type}>
        {children}
      </p>
      <div aria-hidden className="absolute inset-0 bg-cream-deep text-white mix-blend-multiply" style={type}>
        {children}
      </div>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id={outlineId} x="-5%" y="-10%" width="110%" height="120%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="fat" />
          <feMorphology in="SourceAlpha" operator="erode" radius="0.6" result="thin" />
          <feComposite in="fat" in2="thin" operator="out" result="ring" />
          <feFlood floodColor="#5C2E12" />
          <feComposite in2="ring" operator="in" />
        </filter>
      </svg>
      <div aria-hidden className="absolute inset-0 text-bark [transform:translateZ(0)]" style={{ ...type, filter: `url(#${outlineId})` }}>
        {children}
      </div>
    </div>
  );
}

/** The hero's "100% nutty" sticker, stuck on the packet's corner. */
function Sticker() {
  const ringId = useId();
  return (
    <div className="sticker-lift absolute right-[3cqw] top-[3cqw] w-[12cqw] rotate-6 rounded-full border-[0.3cqw] border-cream bg-bark p-[0.3cqw]">
      <div className="relative aspect-square">
        <span className="absolute inset-0 flex items-center justify-center text-[3cqw]">🌰</span>
        <svg viewBox="0 0 200 200" className="rotate-circle absolute inset-0 h-full w-full">
          <defs>
            <path id={ringId} d="M100 100m-75 0a75 75 0 1 0 150 0a75 75 0 1 0-150 0" />
          </defs>
          <text className="fill-white uppercase" style={{ fontFamily: "var(--font-archivo)", fontStretch: "75%", fontSize: "20px", fontWeight: 700 }}>
            <textPath href={`#${ringId}`} textLength="468" lengthAdjust="spacing">
              {"100% NUTTY   100% CERTIFIED ORGANIC   "}
            </textPath>
          </text>
        </svg>
      </div>
    </div>
  );
}
