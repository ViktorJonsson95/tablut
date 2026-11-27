import type { VariantId } from "@tafl/engine";

// Text and example positions for the rules guide.
// The player-facing version of docs/RULES.md. Every example is played through the real engine
// when shown (see RuleExample.tsx), so a wrong example shows up as a wrong result on screen.

/** A piece on an example board: [row, col, piece]. */
export type Placement = [row: number, col: number, piece: "A" | "D" | "K"];
type Coord = [row: number, col: number];

export type Example = {
  caption: string;
  variant: VariantId;
  pieces: Placement[];
  /** Play this move and show its result (captured pieces are marked red). */
  move?: [from: Coord, to: Coord];
  /** Instead of a move: show where this piece can go. */
  showMovesFrom?: Coord;
};

export type Section = {
  title: string;
  text: string[];
  examples?: Example[];
};

// ---------- Tablut 9×9 ----------

const tablut: Section[] = [
  {
    title: "Goal",
    text: [
      "The defenders (light) and their king start in the middle. The attackers (dark) start at the edges and are twice as many.",
      "Defenders win if the king reaches any square on the edge of the board.",
      "Attackers win if they capture the king.",
      "The attackers move first.",
    ],
    examples: [
      {
        caption: "The king reaches the edge: defenders win.",
        variant: "tablut9",
        pieces: [[3, 3, "K"], [8, 8, "A"], [6, 6, "A"]],
        move: [[3, 3], [0, 3]],
      },
    ],
  },
  {
    title: "Moving",
    text: [
      "All pieces, the king too, move any number of empty squares in a straight line, like a rook in chess. No diagonal moves and no jumping over pieces.",
      "The center square is the throne. Only the king may stop on it, but other pieces may pass over it when it's empty.",
    ],
    examples: [
      {
        caption: "Where the selected attacker can go. It stops before the defender.",
        variant: "tablut9",
        pieces: [[4, 4, "K"], [6, 2, "A"], [6, 6, "D"]],
        showMovesFrom: [6, 2],
      },
    ],
  },
  {
    title: "Capturing",
    text: [
      "A piece is captured when you trap it between two of your pieces, in a row or a column (not diagonally).",
      "The capture only happens when you close the trap with your move. Moving in between two enemies yourself is safe.",
      "The king can help capture.",
      "The empty throne counts as an enemy to both sides. With the king on it, it still counts as an enemy to attackers.",
    ],
    examples: [
      {
        caption: "The attacker closes the trap. The defender is captured.",
        variant: "tablut9",
        pieces: [[2, 1, "A"], [2, 2, "D"], [6, 3, "A"], [7, 7, "K"]],
        move: [[6, 3], [2, 3]],
      },
      {
        caption: "Moving in between two enemies is safe.",
        variant: "tablut9",
        pieces: [[2, 1, "A"], [2, 3, "A"], [5, 2, "D"], [7, 7, "K"]],
        move: [[5, 2], [2, 2]],
      },
      {
        caption: "The empty throne acts as the second piece. The attacker is captured.",
        variant: "tablut9",
        pieces: [[4, 3, "A"], [7, 2, "D"], [1, 7, "K"], [8, 8, "A"]],
        move: [[7, 2], [4, 2]],
      },
    ],
  },
  {
    title: "Capturing the king",
    text: [
      "Away from the throne, the king is captured like any other piece: between two attackers.",
      "On the throne he must be surrounded on all four sides. Next to the throne, on the three other sides.",
      "The king can be captured on the edge too.",
    ],
    examples: [
      {
        caption: "Two attackers capture the king away from the throne.",
        variant: "tablut9",
        pieces: [[2, 2, "K"], [2, 1, "A"], [6, 3, "A"], [8, 8, "D"]],
        move: [[6, 3], [2, 3]],
      },
      {
        caption: "Next to the throne, three attackers are needed.",
        variant: "tablut9",
        pieces: [[3, 4, "K"], [2, 4, "A"], [3, 3, "A"], [7, 5, "A"], [8, 8, "D"]],
        move: [[7, 5], [3, 5]],
      },
    ],
  },
];

// ---------- Copenhagen (11×11 and 13×13) ----------

const copenhagen: Section[] = [
  {
    title: "Goal",
    text: [
      "The defenders (light) and their king start in the middle. The attackers (dark) start at the edges and are twice as many.",
      "Defenders win if the king reaches one of the four corners, or builds an unbreakable edge fort (see Special rules).",
      "Attackers win if they capture the king.",
      "The attackers move first.",
    ],
    examples: [
      {
        caption: "The king reaches a corner: defenders win.",
        variant: "copenhagen11",
        pieces: [[3, 0, "K"], [5, 5, "A"], [8, 8, "A"]],
        move: [[3, 0], [0, 0]],
      },
    ],
  },
  {
    title: "Moving",
    text: [
      "All pieces, the king too, move any number of empty squares in a straight line, like a rook in chess. No diagonal moves and no jumping over pieces.",
      "The throne (center) and the four corners are restricted: only the king may stop on them. Other pieces may pass over the empty throne.",
    ],
    examples: [
      {
        caption: "The attacker can't enter the corner.",
        variant: "copenhagen11",
        pieces: [[5, 5, "K"], [10, 8, "A"]],
        showMovesFrom: [10, 8],
      },
    ],
  },
  {
    title: "Capturing",
    text: [
      "A piece is captured when you trap it between two of your pieces, in a row or a column (not diagonally).",
      "The capture only happens when you close the trap with your move. Moving in between two enemies yourself is safe.",
      "The king can help capture.",
      "The corners count as enemies to everyone. The throne always counts as an enemy to attackers, and to defenders when it's empty.",
    ],
    examples: [
      {
        caption: "The attacker closes the trap. The defender is captured.",
        variant: "copenhagen11",
        pieces: [[2, 1, "A"], [2, 2, "D"], [8, 3, "A"], [5, 5, "K"]],
        move: [[8, 3], [2, 3]],
      },
      {
        caption: "The corner acts as the second piece.",
        variant: "copenhagen11",
        pieces: [[0, 1, "A"], [5, 2, "D"], [5, 5, "K"], [9, 9, "A"]],
        move: [[5, 2], [0, 2]],
      },
    ],
  },
  {
    title: "Capturing the king",
    text: [
      "The king must be surrounded by attackers on all four sides, or on three sides if the fourth is the throne.",
      "The king can't be captured on the edge of the board.",
    ],
    examples: [
      {
        caption: "Four attackers capture the king.",
        variant: "copenhagen11",
        pieces: [[2, 2, "K"], [1, 2, "A"], [3, 2, "A"], [2, 1, "A"], [8, 3, "A"], [9, 9, "D"]],
        move: [[8, 3], [2, 3]],
      },
      {
        caption: "Three attackers and the throne capture the king.",
        variant: "copenhagen11",
        pieces: [[4, 5, "K"], [3, 5, "A"], [4, 4, "A"], [8, 6, "A"], [9, 9, "D"]],
        move: [[8, 6], [4, 6]],
      },
      {
        caption: "On the edge the king is safe.",
        variant: "copenhagen11",
        pieces: [[0, 5, "K"], [0, 4, "A"], [1, 5, "A"], [8, 6, "A"], [9, 9, "D"]],
        move: [[8, 6], [0, 6]],
      },
    ],
  },
  {
    title: "Special rules",
    text: [
      "Shieldwall: a row of two or more pieces along the edge is captured together when every piece has an enemy right in front of it and you close both ends (a corner can close one end). A king in the row is not captured.",
      "Edge fort: the defenders win if the king stands on the edge, can move, and is walled in by defenders that the attackers can't capture.",
    ],
    examples: [
      {
        caption: "Shieldwall: both defenders on the edge are captured.",
        variant: "copenhagen11",
        pieces: [
          [10, 4, "D"], [10, 5, "D"], [9, 4, "A"], [9, 5, "A"],
          [10, 3, "A"], [7, 6, "A"], [5, 5, "K"],
        ],
        move: [[7, 6], [10, 6]],
      },
      {
        caption: "Edge fort: the defender closes the fort and the defenders win.",
        variant: "copenhagen11",
        pieces: [
          [10, 5, "K"], [10, 4, "D"], [9, 5, "D"], [9, 6, "D"],
          [2, 2, "A"], [3, 3, "A"], [5, 7, "D"],
        ],
        move: [[5, 7], [10, 7]],
      },
    ],
  },
];

// ---------- Rules for every variant ----------

const endOfGame: Section = {
  title: "Other ways the game ends",
  text: [
    "Encirclement: the attackers win if they close an unbroken ring around the king and all remaining defenders.",
    "No moves: a player who can't make a move loses.",
    "Repetition: if the same position comes up a third time, the defenders lose.",
    "Draw: the game is drawn if no piece is captured for a set number of moves (chosen on the start screen, 100 by default).",
  ],
};

export function guideFor(variant: VariantId): Section[] {
  if (variant === "tablut9") return [...tablut, endOfGame];
  const sections = [...copenhagen, endOfGame];
  if (variant === "copenhagen13") {
    // 13×13 uses exactly the same rules; the examples are shown on the 11×11 board.
    return [
      {
        title: "About 13×13",
        text: [
          "13×13 uses the Copenhagen rules on a bigger board. The examples below are shown on 11×11, but work the same way.",
        ],
      },
      ...sections,
    ];
  }
  return sections;
}
