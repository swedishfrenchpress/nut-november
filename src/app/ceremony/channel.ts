/** The stage window and the presenter window talk over this channel. */
export const CHANNEL = "nut-ceremony";

export type DeckMessage =
  | { type: "hello" }
  | { type: "frame"; frame: number; blank: boolean }
  | { type: "go"; frame: number }
  | { type: "blank" }
  /** A stage window taking over; every other stage window stops answering. */
  | { type: "claim"; id: string };
