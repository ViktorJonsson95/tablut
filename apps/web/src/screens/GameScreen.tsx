import { countPieces, getVariant } from "@tafl/engine";
import type { GameOptions, GameState, VariantId } from "@tafl/engine";
import { Board } from "../components/Board";
import { useGame } from "../hooks/useGame";

type Props = {
  variant: VariantId;
  options: GameOptions;
  onExit: () => void;
};

/** Text shown above the board. */
function statusText(game: GameState): string {
  switch (game.status) {
    case "playing":
      return game.turn === "attacker" ? "Attackers to move" : "Defenders to move";
    case "attackerWon":
      return "Attackers win!";
    case "defenderWon":
      return "Defenders win!";
    case "draw":
      return "Draw";
  }
}

/** The game: status, board and controls. Two players share the same screen. */
export function GameScreen({ variant, options, onExit }: Props) {
  const { game, selected, targets, lastMove, canUndo, clickSquare, undo, restart } = useGame(
    variant,
    options,
  );

  return (
    <main className="screen game">
      <header>
        <button onClick={onExit}>← Back</button>
        <span>{getVariant(variant).name}</span>
      </header>

      <p className={`status ${game.status}`}>{statusText(game)}</p>

      <Board
        game={game}
        selected={selected}
        targets={targets}
        lastMove={lastMove}
        onSquareClick={clickSquare}
      />

      <p className="info">
        Attackers: {countPieces(game, "attacker")} · Defenders: {countPieces(game, "defender")} · Move{" "}
        {game.history.length}
      </p>

      <div className="controls">
        <button onClick={undo} disabled={!canUndo}>
          Undo
        </button>
        <button onClick={restart}>New game</button>
      </div>
    </main>
  );
}
