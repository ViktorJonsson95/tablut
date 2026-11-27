import { useState } from "react";
import { DEFAULT_OPTIONS, VARIANTS } from "@tafl/engine";
import type { GameOptions, VariantId } from "@tafl/engine";

type Props = {
  onStart: (variant: VariantId, options: GameOptions) => void;
};

/** Choices for the draw limit. null = no limit. */
const DRAW_LIMITS: { label: string; value: number | null }[] = [
  { label: "50 moves", value: 50 },
  { label: "100 moves (standard)", value: 100 },
  { label: "200 moves", value: 200 },
  { label: "No limit", value: null },
];

/** Pick board size and settings, then start a game. */
export function StartScreen({ onStart }: Props) {
  const [variant, setVariant] = useState<VariantId>("copenhagen11");
  const [drawLimit, setDrawLimit] = useState<number | null>(DEFAULT_OPTIONS.noCaptureDrawLimit);

  return (
    <main className="screen start">
      <h1>Tafl</h1>

      <section>
        <h2>Board</h2>
        <div className="choices">
          {Object.values(VARIANTS).map((v) => (
            <button
              key={v.id}
              className={v.id === variant ? "choice selected" : "choice"}
              onClick={() => setVariant(v.id)}
            >
              {v.name}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Draw after moves without capture</h2>
        <div className="choices">
          {DRAW_LIMITS.map((limit) => (
            <button
              key={limit.label}
              className={limit.value === drawLimit ? "choice selected" : "choice"}
              onClick={() => setDrawLimit(limit.value)}
            >
              {limit.label}
            </button>
          ))}
        </div>
      </section>

      <button className="primary" onClick={() => onStart(variant, { noCaptureDrawLimit: drawLimit })}>
        Start game
      </button>
    </main>
  );
}
