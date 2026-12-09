"use client";

import { useEffect, useRef, useState } from "react";
import { describeFrame, frames, slides, Stage } from "../deck";
import { CHANNEL, type DeckMessage } from "../channel";
import { CEREMONY_STARTS_AT } from "../slides";

const heading = "mb-2 font-bold font-stretch-condensed uppercase tracking-[0.06em] text-cream/80";

function sinceStart(now: Date) {
  const minutes = Math.round((now.getTime() - CEREMONY_STARTS_AT) / 60000);
  if (minutes < -90) return `Starts in ${Math.round(-minutes / 60)} hours`;
  if (minutes < 0) return `Starts in ${-minutes} min`;
  return `${minutes} min in`;
}

/**
 * The presenter's own window (press P on the slideshow to open it). It mirrors
 * the shared screen, previews the next press and shows speaker notes. The
 * same keys work here and drive the shared screen, so this window can stay in
 * front while the slideshow is the one being shared.
 */
export default function Presenter() {
  const [state, setState] = useState<{ frame: number; blank: boolean } | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [typed, setTyped] = useState("");
  const channel = useRef<BroadcastChannel | null>(null);

  // In the call app's window picker this must never look like the slideshow:
  // sharing it would show every winner one press early.
  useEffect(() => {
    document.title = "Presenter, do not share";
  }, []);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const ch = new BroadcastChannel(CHANNEL);
    channel.current = ch;
    ch.onmessage = (e: MessageEvent<DeckMessage>) => {
      if (e.data.type === "frame") setState({ frame: e.data.frame, blank: e.data.blank });
    };
    ch.postMessage({ type: "hello" } satisfies DeckMessage);
    return () => ch.close();
  }, []);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const send = (msg: DeckMessage) => channel.current?.postMessage(msg);
    const onKey = (e: KeyboardEvent) => {
      if (!state || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key;
      // Type a slide number, then Enter, to jump there
      if (/^[0-9]$/.test(key)) {
        setTyped((t) => (t + key).slice(-2));
        return;
      }
      if (key === "Escape") {
        setTyped("");
        return;
      }
      if (key === "Enter" && typed) {
        e.preventDefault();
        const target = frames.findIndex((f) => f.s === Number(typed) - 1);
        if (target >= 0) send({ type: "go", frame: target });
        setTyped("");
        return;
      }
      if (key === "b" || key === "B" || key === ".") send({ type: "blank" });
      else if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(key)) {
        e.preventDefault();
        send({ type: "go", frame: state.frame + 1 });
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(key)) {
        e.preventDefault();
        send({ type: "go", frame: state.frame - 1 });
      } else if (key === "Home") send({ type: "go", frame: 0 });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state, typed]);

  const banner = (
    <p className="bg-pumpkin px-6 py-2 text-center text-lg font-bold text-cream">Presenter view. Share the slideshow window, not this one.</p>
  );

  if (!state) {
    return (
      <main id="main" className="min-h-screen bg-bark-dark text-cream">
        {banner}
        <div className="flex min-h-[80vh] items-center justify-center p-8 text-center">
          <div>
            <h1 className="text-3xl font-bold">Waiting for the slideshow</h1>
            <p className="mt-3 text-lg text-cream/85">Open /ceremony in another window of this browser, then press P there.</p>
          </div>
        </div>
      </main>
    );
  }

  const { s, step } = frames[state.frame];
  const slide = slides[s];
  const steps = slide.steps ?? 1;
  const left = steps - 1 - step;
  const atEnd = state.frame === frames.length - 1;

  return (
    <main id="main" className="min-h-screen bg-bark-dark text-cream">
      {banner}
      <h1 className="sr-only">Presenter view</h1>
      <div className="grid gap-6 px-6 py-5 lg:grid-cols-[2fr_1fr]">
        <section className="flex flex-col gap-5">
          <div>
            <p className={heading}>On screen{state.blank ? ": blanked" : ""}</p>
            <div className={state.blank ? "opacity-30" : undefined}>
              <Stage frame={state.frame} />
            </div>
          </div>
          <div>
            <p className={heading}>Notes</p>
            <p className="text-2xl leading-snug">{slide.notes ?? "No notes for this slide."}</p>
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <div>
            <p className={heading}>Next press</p>
            {atEnd ? (
              <p className="text-lg">That was the last slide.</p>
            ) : (
              <>
                <Stage frame={state.frame + 1} />
                <p className="mt-2 text-lg font-semibold">{describeFrame(state.frame + 1)}</p>
              </>
            )}
          </div>

          <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 border-t-2 border-cream/25 pt-4 text-lg">
            <dt className="text-cream/80">Slide</dt>
            <dd className="font-semibold">
              {s + 1} of {slides.length}, {slide.band}
            </dd>
            <dt className="text-cream/80">This slide</dt>
            <dd className="font-semibold">{left === 0 ? "Next press moves on" : `${left} more ${left === 1 ? "press" : "presses"} here`}</dd>
            <dt className="text-cream/80">Time</dt>
            <dd className="font-semibold">{now ? `${now.toISOString().slice(11, 16)} UTC, ${sinceStart(now)}` : ""}</dd>
            {typed && (
              <>
                <dt className="text-cream/80">Jump to</dt>
                <dd className="font-semibold">Slide {typed}, press Enter</dd>
              </>
            )}
          </dl>

          <div className="border-t-2 border-cream/25 pt-4 text-base leading-relaxed text-cream/85">
            <p className={heading}>Keys</p>
            <p>Right, Space or a clicker: next. Left: back.</p>
            <p>A slide number, then Enter: jump there. Escape clears it.</p>
            <p>B: blank the shared screen. Home: back to the start.</p>
            <p>On the slideshow window: F for fullscreen.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
