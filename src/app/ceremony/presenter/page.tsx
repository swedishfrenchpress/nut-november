"use client";

import { useEffect, useRef, useState } from "react";
import { describeFrame, frames, slides, Stage } from "../deck";
import { CHANNEL, type DeckMessage } from "../channel";

/**
 * The presenter's own window (press P on the slideshow to open it). It mirrors
 * the shared screen, previews the next press and shows speaker notes. The
 * same keys work here and drive the shared screen, so this window can stay in
 * front while the slideshow is the one being shared.
 */
export default function Presenter() {
  const [state, setState] = useState<{ frame: number; blank: boolean } | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);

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
  }, [state]);

  if (!state) {
    return (
      <main id="main" className="flex min-h-screen items-center justify-center bg-bark-dark p-8 text-center text-cream">
        <div>
          <h1 className="text-3xl font-bold">Waiting for the slideshow</h1>
          <p className="mt-3 text-lg text-cream/85">Open /ceremony in another window of this browser, then press P there.</p>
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
    <main id="main" className="min-h-screen bg-bark-dark px-6 py-5 text-cream">
      <h1 className="sr-only">Presenter view</h1>
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <p className="mb-2 font-bold font-stretch-condensed uppercase tracking-[0.06em] text-cream/80">
            On screen{state.blank ? ": blanked" : ""}
          </p>
          <div className={state.blank ? "opacity-30" : undefined}>
            <Stage frame={state.frame} />
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <div>
            <p className="mb-2 font-bold font-stretch-condensed uppercase tracking-[0.06em] text-cream/80">Next press</p>
            {atEnd ? (
              <p className="text-lg">That was the last slide.</p>
            ) : (
              <>
                <Stage frame={state.frame + 1} />
                <p className="mt-2 text-lg font-semibold">{describeFrame(state.frame + 1)}</p>
              </>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t-2 border-cream/25 pt-4 text-lg">
            <dt className="text-cream/80">Slide</dt>
            <dd className="font-semibold tabular-nums">
              {s + 1} of {slides.length}, {slide.band}
            </dd>
            <dt className="text-cream/80">This slide</dt>
            <dd className="font-semibold">
              {left === 0 ? "Next press moves on" : `${left} more ${left === 1 ? "press" : "presses"} here`}
            </dd>
            <dt className="text-cream/80">Time</dt>
            <dd className="font-semibold tabular-nums">
              {now ? `${now.toISOString().slice(11, 16)} UTC` : ""}
            </dd>
          </dl>

          {slide.notes && (
            <div className="border-t-2 border-cream/25 pt-4">
              <p className="mb-1 font-bold font-stretch-condensed uppercase tracking-[0.06em] text-cream/80">Notes</p>
              <p className="text-xl leading-snug">{slide.notes}</p>
            </div>
          )}

          <p className="mt-auto text-base text-cream/75">
            Arrows or a clicker move the shared screen. B blanks it, Home goes back to the start.
          </p>
        </section>
      </div>
    </main>
  );
}
