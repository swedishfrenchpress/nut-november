"use client";

import {
  CSSProperties,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useState,
} from "react";
import Image from "next/image";
import { PacketShadow } from "../components/PacketPage";
import { prizeCards, type PrizeCardData } from "../components/prize-card/prizes";
import { CEREMONY_LABEL, honorableMentions, presenters, winners, type Project } from "./slides";
import "./ceremony.css";

// The slideshow is one 16:9 stage, scaled to the window. Every size inside it
// is in cqw (1% of the stage's width), so it looks the same on a laptop and a
// projector.

const display: CSSProperties = { fontFamily: "var(--font-sauce-tm)", letterSpacing: "0.04em" };
const label = "font-bold font-stretch-condensed uppercase tracking-[0.06em]";

type Slide = {
  /** Printed on the packet's foot band. */
  band: string;
  /** How many key presses the slide takes; each step after 0 reveals more. */
  steps?: number;
  render: (step: number) => ReactNode;
};

function prize(key: string): PrizeCardData {
  return prizeCards.find((p) => p.key === key)!;
}

function buildSlides(): Slide[] {
  const prizeSlides: Slide[] = winners.flatMap((w, i): Slide[] => {
    const band = `Prize ${i + 1} of ${winners.length}`;
    const p = prize(w.prize);
    // The troll: the Golden Nut stops on "And the winner is", cuts to the
    // sponsors, then comes back: the same screen, a drumroll, then the
    // winner with confetti.
    if (w.prize === "golden") {
      const finale: Stage[] = ["tease", "drumroll", "revealed"];
      return [
        { band, render: () => <PrizeSlide prize={p} winner={w.project} revealed={false} /> },
        { band: "A word from our sponsors", steps: 2, render: (step) => <SponsorsSlide step={step} /> },
        {
          band,
          steps: finale.length,
          render: (step) => <PrizeSlide prize={p} winner={w.project} stage={finale[step]} celebrate />,
        },
      ];
    }
    return [{ band, steps: 2, render: (step) => <PrizeSlide prize={p} winner={w.project} revealed={step > 0} /> }];
  });

  return [
    { band: "Award ceremony", render: () => <TitleSlide /> },
    { band: "Tonight", render: () => <AgendaSlide /> },
    { band: "Show and tell", render: () => <ShowAndTellSlide /> },
    ...presenters.map((p, i) => ({
      band: `Show and tell, ${i + 1} of ${presenters.length}`,
      render: () => <PresenterSlide index={i} />,
    })),
    {
      band: "Honorable mentions",
      steps: honorableMentions.length + 1,
      render: (step) => <MentionsSlide shown={step} />,
    },
    ...prizeSlides,
    { band: "The winners", render: () => <RecapSlide /> },
    { band: "Thank you", render: () => <ClosingSlide /> },
  ];
}

const slides = buildSlides();
// Every key press is one frame: a slide, or one step of a slide's reveal.
const frames = slides.flatMap((slide, s) => Array.from({ length: slide.steps ?? 1 }, (_, step) => ({ s, step })));

export default function Ceremony() {
  const [frame, setFrame] = useState(0);

  // Remember the slide in the URL so a reload keeps your place.
  useEffect(() => {
    const n = Number(window.location.hash.replace("#", ""));
    if (Number.isInteger(n) && n > 1) {
      const first = frames.findIndex((f) => f.s === n - 1);
      // Restoring from the URL belongs to the first paint, not to an effect
      // reacting to state, so set it once here.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (first >= 0) setFrame(first);
    }
  }, []);

  const go = useCallback(
    (to: number) => {
      const next = Math.max(0, Math.min(frames.length - 1, to));
      setFrame(next);
      window.history.replaceState(null, "", `#${frames[next].s + 1}`);
    },
    []
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        go(frame + 1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) {
        e.preventDefault();
        go(frame - 1);
      } else if (e.key === "Home") {
        go(0);
      } else if (e.key === "End") {
        go(frames.length - 1);
      } else if (e.key === "f" || e.key === "F") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [frame, go]);

  const { s, step } = frames[frame];
  const slide = slides[s];

  return (
    <main
      id="main"
      className="hero-autumn fixed inset-0 flex select-none items-center justify-center overflow-hidden"
      onClick={() => go(frame + 1)}
      onContextMenu={(e) => {
        e.preventDefault();
        go(frame - 1);
      }}
    >
      <h1 className="sr-only">Nut November award ceremony</h1>
      <div
        className="relative aspect-video w-[min(100vw,calc(100vh*16/9))]"
        style={{ containerType: "inline-size" }}
      >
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
    </main>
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
      <p className="mt-[0.6cqw] text-[2cqw] font-medium text-bark animate-slide-up-delay">{CEREMONY_LABEL}</p>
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
      <ol className="mt-[3.4cqw] w-full max-w-[64cqw] text-left">
        {items.map(([title, note], i) => (
          <li key={title} className="flex items-baseline gap-[2.4cqw] border-t-[0.3cqw] border-bark py-[1.4cqw] last:border-b-[0.3cqw]">
            <span className="w-[4cqw] text-[3.6cqw] font-extrabold font-stretch-expanded text-pumpkin tabular-nums">{i + 1}</span>
            <span className="text-[3cqw] font-bold">{title}</span>
            <span className="ml-auto text-[1.8cqw] text-bark/85">{note}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

/** Opens on empty slots; each key press fills the next one in. */
function MentionsSlide({ shown }: { shown: number }) {
  return (
    <>
      <Heading>Honorable mentions</Heading>
      {/* Fixed height, so filling a slot never moves the heading */}
      <ul className="mt-[3cqw] grid h-[21cqw] w-full grid-cols-4 items-start gap-[1.8cqw] text-left">
        {honorableMentions.map((m, i) =>
          i < shown ? (
            <li key={`${m.name}-shown`} className="animate-slide-up">
              <Shot project={m} tilt={i % 2 ? 1 : -1} />
              <p className="mt-[1.4cqw] whitespace-nowrap text-[2cqw] font-bold leading-tight">{m.name}</p>
              <p className="mt-[0.3cqw] text-[1.4cqw] leading-snug text-bark/85">{m.tagline}</p>
            </li>
          ) : (
            <li key={`${m.name}-hidden`} aria-hidden>
              <div className="flex aspect-[16/10] items-center justify-center border-[0.3cqw] border-dashed border-bark/35">
                <span className="text-[3cqw] font-extrabold font-stretch-expanded text-bark/25 tabular-nums">{i + 1}</span>
              </div>
            </li>
          )
        )}
      </ul>
    </>
  );
}

type Stage = "tease" | "drumroll" | "revealed";

function PrizeSlide({
  prize,
  winner,
  revealed = false,
  stage = revealed ? "revealed" : "tease",
  celebrate = false,
}: {
  prize: PrizeCardData;
  winner: Project;
  revealed?: boolean;
  stage?: Stage;
  /** The finale: confetti and a big trophy on the reveal. */
  celebrate?: boolean;
}) {
  revealed = stage === "revealed";
  return (
    <>
      {celebrate && revealed && <Confetti />}
      <FoilWord finish={prize.finish} size={prize.word.length > 6 ? 9 : 10}>
        {prize.word}
      </FoilWord>

      {/* Two fixed columns, so the reveal never moves anything around it */}
      <div className="mt-[2.4cqw] grid w-full grid-cols-[1fr_1.1fr] items-center gap-[4cqw] text-left">
        <div>
          <p className="text-[3.2cqw] font-bold leading-tight">{prize.title}</p>
          <p className="mt-[0.6cqw] text-[1.7cqw] text-bark/85 text-pretty">{prize.blurb}</p>
          <div className="mt-[2cqw] h-[11cqw] border-t-[0.3cqw] border-bark pt-[1.4cqw]">
            {revealed ? (
              <>
                <p className={`text-[1.5cqw] text-bark ${label}`}>The winner is</p>
                <p
                  className="animate-slide-up mt-[0.4cqw] flex items-center gap-[1.2cqw] leading-none whitespace-nowrap text-pumpkin"
                  style={{ ...display, fontSize: winner.name.length > 12 ? "3.3cqw" : "4.6cqw" }}
                >
                  {winner.name}
                  {!celebrate && (
                    <span className="text-[3.4cqw]" aria-hidden>
                      <span className="prize-reveal">{prize.reveal}</span>
                    </span>
                  )}
                </p>
                <p className="animate-slide-up-delay mt-[0.8cqw] text-[1.7cqw] font-medium">{winner.tagline}</p>
              </>
            ) : stage === "drumroll" ? (
              <p className="ceremony-drumroll mt-[0.6cqw] text-[5cqw] leading-none text-pumpkin" style={display}>
                Drumroll<span className="ceremony-dots" aria-hidden><span>.</span><span>.</span><span>.</span></span>
              </p>
            ) : (
              <p className={`text-[2cqw] text-bark/70 ${label}`}>And the winner is</p>
            )}
          </div>
        </div>
        {revealed ? (
          <div className="animate-slide-up relative">
            <Shot project={winner} tilt={1} caption />
            {celebrate && (
              <span aria-hidden className="ceremony-trophy absolute -left-[4cqw] -top-[5cqw] text-[11cqw] leading-none">
                <span className="prize-reveal">🏆</span>
              </span>
            )}
          </div>
        ) : (
          <div aria-hidden className="flex aspect-[16/10] items-center justify-center border-[0.3cqw] border-dashed border-bark/35">
            {stage === "drumroll" ? (
              <span className="ceremony-drum text-[8cqw] leading-none">🥁</span>
            ) : (
              <span className="text-[7cqw] font-extrabold font-stretch-expanded text-bark/20">?</span>
            )}
          </div>
        )}
      </div>
    </>
  );
}

const sponsors = [
  {
    name: "OpenCash",
    logo: "/open-cash-logo.png",
    width: 2196,
    height: 1000,
    sats: "400,000",
    what: "seeded the prize pool",
    site: "opencash.dev",
  },
  {
    name: "Nodesignal",
    logo: "/ceremony/nodesignal-logo.jpg",
    width: 1167,
    height: 1347,
    sats: "400,000",
    what: "funded the Value4Value track",
    site: "nodesignal.space",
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
      <p className={`text-[2cqw] text-pumpkin ${label}`}>A word from our sponsors</p>
      <h2 className="mt-[0.6cqw] text-[5.6cqw] leading-[0.95] text-bark" style={display}>
        Thank you
      </h2>
      <ul className="mt-[2.6cqw] grid w-full max-w-[70cqw] grid-cols-2 gap-[3cqw] text-left">
        {sponsors.map((sp, i) => (
          <li key={sp.name} className="animate-slide-up" style={{ animationDelay: `${0.1 + i * 0.25}s` }}>
            <div
              className="sticker-lift flex h-[14cqw] items-center justify-center border-[0.3cqw] border-bark bg-white p-[1.6cqw]"
              style={{ rotate: `${i ? 1 : -1}deg` }}
            >
              <Image src={sp.logo} alt={sp.name} width={sp.width} height={sp.height} className="h-full w-auto object-contain" />
            </div>
            <p className="mt-[1.6cqw] flex items-baseline gap-[0.8cqw]">
              <span className="text-[3cqw] leading-none font-extrabold font-stretch-expanded text-pumpkin tabular-nums">{sp.sats}</span>
              <span className="text-[1.8cqw] font-bold font-stretch-condensed uppercase">sats</span>
            </p>
            <p className="mt-[0.4cqw] text-[1.8cqw] font-medium">
              {sp.name} {sp.what}
            </p>
          </li>
        ))}
      </ul>
      <p className="animate-slide-up-delay mt-[2.4cqw] text-[1.8cqw] text-bark/85">
        And every donor who zapped the pool bigger.
      </p>
    </>
  );
}

function RecapSlide() {
  return (
    <>
      <Heading>The winners</Heading>
      <ul className="mt-[2cqw] w-full max-w-[70cqw] text-left">
        {[...winners].reverse().map((w) => {
          const p = prize(w.prize);
          return (
            <li key={w.prize} className="flex items-center gap-[2cqw] border-t-[0.3cqw] border-bark py-[0.7cqw] last:border-b-[0.3cqw]">
              <span className="text-[2.6cqw]" aria-hidden>
                {p.reveal}
              </span>
              <span className="text-[2cqw] font-semibold text-bark/85">{p.title}</span>
              <span className="ml-auto text-[2.8cqw] font-bold">{w.project.name}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ShowAndTellSlide() {
  return (
    <>
      <Heading>Show and tell</Heading>
      <p className="mt-[1.2cqw] text-[2.2cqw] font-medium">Four builders, four demos.</p>
      <ol className="mt-[3cqw] flex flex-wrap justify-center gap-[1.6cqw]">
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
      <p className="absolute bottom-[1.6cqw] left-[6cqw] text-[1.6cqw] text-bark/80">
        Up next: {next ? next.name : "Honorable mentions"}
      </p>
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
      <p className="mt-[0.4cqw] text-[1.8cqw] font-bold animate-slide-up-delay">nutnovember.org</p>
      <Sticker />
    </>
  );
}

/* Pieces */

// Confetti in the packet's colours and the prize foils'. Positions come from
// a fixed seed so every run of the finale looks the same.
const CONFETTI_COLORS = ["#B94A16", "#e6c27c", "#fbf0d4", "#c9973f", "#5C2E12", "#3fe0a0", "#ff4fa3", "#2fd8ff"];
const confettiPieces = (() => {
  let seed = 8;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 140 }, (_, i) => {
    const angle = rand() * Math.PI * 2;
    const reach = 18 + rand() * 42;
    return {
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dx: `${Math.cos(angle) * reach}cqw`,
      dy: `${Math.sin(angle) * reach * 0.6 - 12}cqw`,
      fall: `${20 + rand() * 30}cqw`,
      spin: `${(rand() - 0.5) * 1440}deg`,
      delay: `${rand() * 0.35 + (i % 2) * 0.5}s`,
      duration: `${2.6 + rand() * 1.8}s`,
      w: `${0.5 + rand() * 0.7}cqw`,
      h: `${0.9 + rand() * 1.2}cqw`,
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
              borderRadius: c.round ? "50%" : "1px",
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
 * A picture of the project, printed and stuck onto the packet: bark border,
 * a slight tilt and the sticker shadow. Projects without one get a printed
 * card with their tagline instead.
 */
function Shot({ project, tilt = 0, caption = false }: { project: Project; tilt?: number; caption?: boolean }) {
  return (
    <figure>
      <div
        className="sticker-lift relative aspect-[16/10] overflow-hidden border-[0.3cqw] border-bark bg-white"
        style={{ rotate: `${tilt * 1.2}deg` }}
      >
        {project.image ? (
          <Image
            src={project.image}
            alt={`${project.name}: ${project.tagline}`}
            fill
            sizes="50vw"
            className={project.fit === "contain" ? "object-contain" : "object-cover object-top"}
          />
        ) : (
          <div className="hero-autumn absolute inset-0 flex flex-col items-center justify-center gap-[1cqw] px-[3cqw] text-center text-cream">
            <span className="text-[6cqw] leading-none" aria-hidden>
              🕹️
            </span>
            <span className="text-[2.6cqw] leading-tight" style={display}>
              {project.name}
            </span>
          </div>
        )}
      </div>
      {caption && <figcaption className="mt-[1.2cqw] text-right text-[1.4cqw] font-semibold text-bark/80">{project.site}</figcaption>}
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
      <div className="prize-holo absolute inset-0" data-finish={finish} aria-hidden>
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
