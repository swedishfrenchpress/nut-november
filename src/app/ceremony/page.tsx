"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { frames, Stage } from "./deck";
import { CHANNEL, type DeckMessage } from "./channel";

/**
 * The shared screen. Only keys drive it (a clicker sends keys too): a stray
 * click while switching back from the call app must never advance a reveal.
 *
 *   Right, Down, Space, Page Down, Enter   next
 *   Left, Up, Page Up, Backspace           back
 *   Home                                   first slide
 *   B or .                                 blank the screen (any key brings it back)
 *   F                                      fullscreen
 *   P                                      open the presenter window
 */
export default function Ceremony() {
  const [frame, setFrame] = useState(0);
  const [blank, setBlank] = useState(false);
  const [idle, setIdle] = useState(false);
  const channel = useRef<BroadcastChannel | null>(null);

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

  const go = useCallback((from: number, to: number) => {
    const next = Math.max(0, Math.min(frames.length - 1, to));
    if (next === from) return;
    setFrame(next);
    window.history.replaceState(null, "", `#${frames[next].s + 1}`);
  }, []);

  // Keep the presenter window in step, and let it drive. Only one stage
  // answers: the one opened or used last, so a rehearsal tab left open
  // elsewhere goes quiet instead of following along.
  const stageId = useRef("");
  const active = useRef(true);
  const claim = useCallback(() => {
    active.current = true;
    channel.current?.postMessage({ type: "claim", id: stageId.current } satisfies DeckMessage);
  }, []);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    stageId.current = crypto.randomUUID();
    const ch = new BroadcastChannel(CHANNEL);
    channel.current = ch;
    claim();
    return () => ch.close();
  }, [claim]);

  useEffect(() => {
    const ch = channel.current;
    if (!ch) return;
    if (active.current) ch.postMessage({ type: "frame", frame, blank } satisfies DeckMessage);
    ch.onmessage = (e: MessageEvent<DeckMessage>) => {
      if (e.data.type === "claim") {
        if (e.data.id !== stageId.current) active.current = false;
        return;
      }
      if (!active.current) return;
      if (e.data.type === "hello") ch.postMessage({ type: "frame", frame, blank } satisfies DeckMessage);
      if (e.data.type === "go") {
        setBlank(false);
        go(frame, e.data.frame);
      }
      if (e.data.type === "blank") setBlank((b) => !b);
    };
  }, [frame, blank, go]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // Driving this window by hand makes it the one the presenter follows
      if (!active.current) claim();
      const key = e.key;
      if (key === "b" || key === "B" || key === ".") {
        setBlank((b) => !b);
        return;
      }
      if (blank) {
        // The first key after a blank only brings the slide back.
        e.preventDefault();
        setBlank(false);
        return;
      }
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(key)) {
        e.preventDefault();
        go(frame, frame + 1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(key)) {
        e.preventDefault();
        go(frame, frame - 1);
      } else if (key === "Home") {
        go(frame, 0);
      } else if (key === "f" || key === "F") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.();
      } else if (key === "p" || key === "P") {
        window.open("/ceremony/presenter", "nut-ceremony-presenter", "width=1280,height=800");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [frame, blank, go, claim]);

  // Hide the pointer once it has been still for two seconds.
  useEffect(() => {
    let timer = window.setTimeout(() => setIdle(true), 2000);
    const onMove = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), 2000);
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <main
      id="main"
      className="fixed inset-0 flex select-none items-center justify-center overflow-hidden bg-cream-deep"
      style={{ cursor: idle ? "none" : undefined }}
    >
      <h1 className="sr-only">Nut November award ceremony</h1>
      <div className="w-[min(100vw,calc(100vh*16/9))]">
        <Stage frame={frame} />
      </div>
      {blank && <div aria-hidden className="fixed inset-0 z-50 bg-bark-dark" />}
    </main>
  );
}
