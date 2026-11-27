import { chooseMove } from "@tafl/ai";
import type { Level } from "@tafl/ai";
import type { GameState, Move } from "@tafl/engine";

// Runs in a Web Worker: a separate thread, so the page doesn't freeze while the AI thinks.
// The page sends a position, the worker answers with a move.
// See: https://vite.dev/guide/features#web-workers

export type AiRequest = { id: number; state: GameState; level: Level };
export type AiResponse = { id: number; move: Move };

// Inside a worker, postMessage sends a message back to the page.
const reply = (message: AiResponse) =>
  (globalThis as unknown as { postMessage: (m: AiResponse) => void }).postMessage(message);

globalThis.addEventListener("message", (event: Event) => {
  const { id, state, level } = (event as MessageEvent<AiRequest>).data;
  reply({ id, move: chooseMove(state, level) });
});
