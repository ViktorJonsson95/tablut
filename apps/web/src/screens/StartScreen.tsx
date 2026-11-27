import { useState } from "react";
import { DEFAULT_OPTIONS, VARIANTS } from "@tafl/engine";
import type { GameOptions, Side, VariantId } from "@tafl/engine";
import type { Level } from "@tafl/ai";
import type { Opponent } from "../hooks/useGame";

type Props = {
  onStart: (variant: VariantId, options: GameOptions, opponent: Opponent) => void;
  onShowRules: (variant: VariantId) => void;
};

/** Choices for the draw limit. null = no limit. */
const DRAW_LIMITS: { label: string; value: number | null }[] = [
  { label: "50 moves", value: 50 },
  { label: "100 moves (standard)", value: 100 },
  { label: "200 moves", value: 200 },
  { label: "No limit", value: null },
];

const LEVELS: { label: string; value: Level }[] = [
  { label: "Easy", value: "easy" },
  { label: "Medium", value: "medium" },
  { label: "Hard", value: "hard" },
];

/** A row of buttons where exactly one is selected. */
function Choices<T>({
  items,
  value,
  onChange,
}: {
  items: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="choices">
      {items.map((item) => (
        <button
          key={item.label}
          className={item.value === value ? "choice selected" : "choice"}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

/** Pick board size, opponent and settings, then start a game. */
export function StartScreen({ onStart, onShowRules }: Props) {
  const [variant, setVariant] = useState<VariantId>("copenhagen11");
  const [drawLimit, setDrawLimit] = useState<number | null>(DEFAULT_OPTIONS.noCaptureDrawLimit);
  const [vsComputer, setVsComputer] = useState(true);
  const [mySide, setMySide] = useState<Side>("defender");
  const [level, setLevel] = useState<Level>("medium");

  function start() {
    const opponent: Opponent = vsComputer
      ? { kind: "ai", side: mySide === "attacker" ? "defender" : "attacker", level }
      : { kind: "human" };
    onStart(variant, { noCaptureDrawLimit: drawLimit }, opponent);
  }

  return (
    <main className="screen start">
      <h1>Tafl</h1>

      <section>
        <h2>Board</h2>
        <Choices
          items={Object.values(VARIANTS).map((v) => ({ label: v.name, value: v.id }))}
          value={variant}
          onChange={setVariant}
        />
      </section>

      <section>
        <h2>Opponent</h2>
        <Choices
          items={[
            { label: "Computer", value: true },
            { label: "Two players", value: false },
          ]}
          value={vsComputer}
          onChange={setVsComputer}
        />
      </section>

      {vsComputer && (
        <>
          <section>
            <h2>You play</h2>
            <Choices
              items={[
                { label: "Defenders (king)", value: "defender" as Side },
                { label: "Attackers", value: "attacker" as Side },
              ]}
              value={mySide}
              onChange={setMySide}
            />
          </section>
          <section>
            <h2>Difficulty</h2>
            <Choices items={LEVELS} value={level} onChange={setLevel} />
          </section>
        </>
      )}

      <section>
        <h2>Draw after moves without capture</h2>
        <Choices items={DRAW_LIMITS} value={drawLimit} onChange={setDrawLimit} />
      </section>

      <button className="primary" onClick={start}>
        Start game
      </button>
      <button onClick={() => onShowRules(variant)}>How to play</button>
    </main>
  );
}
