import { applyMove, getVariant, neighbors, sideOf } from "@tafl/engine";
import type { GameState, Move, Side, VariantConfig } from "@tafl/engine";
import { evaluate } from "./evaluate";
import { movesIn, play } from "./position";
import type { Node } from "./position";

// Minimax search with alpha-beta pruning and iterative deepening.
// - Minimax: try every move, then every answer, and so on, assuming both sides play their best.
//   https://www.chessprogramming.org/Minimax
// - Alpha-beta: skip branches that can't change the result. Same answer, far fewer positions.
//   https://www.chessprogramming.org/Alpha-Beta
// - Iterative deepening: search 1 move ahead, then 2, then 3... until time runs out,
//   and use the answer from the deepest search that finished.
//   https://www.chessprogramming.org/Iterative_Deepening
//
// We use the "negamax" form: a score is always seen from the side to move,
// so the score for one side is minus the score for the other.
// https://www.chessprogramming.org/Negamax

export type SearchOptions = {
  /** Stop starting new searches after this many milliseconds (depth 1 always finishes). */
  timeMs: number;
  /** Never search deeper than this. */
  maxDepth: number;
};

export type SearchResult = {
  move: Move;
  score: number; // from the point of view of the side to move
  depth: number; // deepest search that finished
  nodes: number; // positions looked at
};

const WIN = 1_000_000;
const INFINITY = 10_000_000;

class Timeout extends Error {}

/** Score of a position for the side to move. */
function evaluateFor(node: Node, variant: VariantConfig): number {
  const forAttacker = evaluate(node.board, variant);
  return node.turn === "attacker" ? forAttacker : -forAttacker;
}

/**
 * Put the most promising moves first. Alpha-beta prunes much more when good moves are tried early.
 * Cheap guess: king moves, and moves that land next to an enemy (possible captures).
 */
function orderMoves(moves: Move[], node: Node, variant: VariantConfig): Move[] {
  const enemy: Side = node.turn === "attacker" ? "defender" : "attacker";
  const guess = (move: Move) => {
    let value = node.board[move.from] === "king" ? 10 : 0;
    for (const n of neighbors(move.to, variant.size)) {
      const piece = node.board[n];
      if (piece && sideOf(piece) === enemy) value += piece === "king" ? 5 : 3;
    }
    return value;
  };
  return moves
    .map((move) => ({ move, value: guess(move) }))
    .sort((a, b) => b.value - a.value)
    .map((entry) => entry.move);
}

export function searchBestMove(state: GameState, options: SearchOptions): SearchResult {
  const variant = getVariant(state.variant);
  const deadline = Date.now() + options.timeMs;
  const me = state.turn;
  let nodes = 0;
  let currentDepth = 0;

  function negamax(node: Node, depth: number, alpha: number, beta: number, ply: number): number {
    nodes++;
    // Checking the clock costs time too, so only do it every 1024 positions.
    if (currentDepth > 1 && (nodes & 1023) === 0 && Date.now() > deadline) throw new Timeout();

    if (depth === 0) return evaluateFor(node, variant);

    const moves = movesIn(node, state.variant);
    if (moves.length === 0) return -WIN + ply; // can't move = lose

    let best = -INFINITY;
    for (const move of orderMoves(moves, node, variant)) {
      const result = play(node, move, variant);
      // Win now (captured or escaped king). Faster wins score a little higher (- ply).
      const score =
        result.kingCaptured || result.kingEscaped
          ? WIN - ply
          : -negamax(result.node, depth - 1, -beta, -alpha, ply + 1);

      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break; // the opponent will never allow this line: prune
    }
    return best;
  }

  // ---- Root: check the real rules once, then search ----

  const rootMoves = movesIn({ board: state.board, turn: me }, state.variant);
  if (rootMoves.length === 0) throw new Error("No legal moves to search");

  // With the full rules (repetition, encirclement, edge fort...) look for an instant win,
  // and drop moves that lose on the spot, unless every move does.
  const myWin = me === "attacker" ? "attackerWon" : "defenderWon";
  const myLoss = me === "attacker" ? "defenderWon" : "attackerWon";
  const safeMoves: Move[] = [];
  for (const move of rootMoves) {
    const status = applyMove(state, move).status;
    if (status === myWin) return { move, score: WIN, depth: 1, nodes: rootMoves.length };
    if (status !== myLoss) safeMoves.push(move);
  }
  let candidates = orderMoves(safeMoves.length > 0 ? safeMoves : rootMoves, state, variant);

  let bestMove = candidates[0]!;
  let bestScore = -INFINITY;
  let finishedDepth = 0;

  for (let depth = 1; depth <= options.maxDepth; depth++) {
    currentDepth = depth;
    if (depth > 1 && Date.now() > deadline) break;

    try {
      const scored: { move: Move; score: number }[] = [];
      let alpha = -INFINITY;
      for (const move of candidates) {
        const result = play(state, move, variant);
        const score =
          result.kingCaptured || result.kingEscaped
            ? WIN
            : -negamax(result.node, depth - 1, -INFINITY, -alpha, 1);
        scored.push({ move, score });
        if (score > alpha) alpha = score;
      }

      // This depth finished: remember the best move, and try the best moves first next time.
      scored.sort((a, b) => b.score - a.score);
      bestMove = scored[0]!.move;
      bestScore = scored[0]!.score;
      finishedDepth = depth;
      candidates = scored.map((entry) => entry.move);

      if (bestScore >= WIN - 100) break; // found a forced win, no need to look deeper
    } catch (error) {
      if (error instanceof Timeout) break; // use the last finished depth
      throw error;
    }
  }

  return { move: bestMove, score: bestScore, depth: finishedDepth, nodes };
}
