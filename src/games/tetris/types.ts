export const BOARD_ROWS = 20;
export const BOARD_COLS = 10;

export type PieceKey = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export type Cell = PieceKey | null;
export type Board = Cell[][];

export type PieceBlueprint = {
  key: PieceKey;
  shape: number[][];
};

export type ActivePiece = PieceBlueprint & {
  x: number;
  y: number;
};

export type TetrisStatus = "idle" | "running" | "paused" | "over";

export type TetrisState = {
  board: Board;
  active: ActivePiece;
  next: PieceBlueprint;
  bag: PieceBlueprint[];
  score: number;
  lines: number;
  level: number;
  status: TetrisStatus;
  lastClear: number;
};

export const PIECE_STYLES: Record<
  PieceKey,
  { fill: string; glow: string; ghost: string; preview: string }
> = {
  I: {
    fill: "#48b7d4",
    glow: "rgba(72, 183, 212, 0.42)",
    ghost: "rgba(72, 183, 212, 0.22)",
    preview: "#daf6fc",
  },
  O: {
    fill: "#f2b84b",
    glow: "rgba(242, 184, 75, 0.38)",
    ghost: "rgba(242, 184, 75, 0.22)",
    preview: "#fff1c9",
  },
  T: {
    fill: "#9b79d4",
    glow: "rgba(155, 121, 212, 0.36)",
    ghost: "rgba(155, 121, 212, 0.22)",
    preview: "#efe4ff",
  },
  S: {
    fill: "#57a66e",
    glow: "rgba(87, 166, 110, 0.36)",
    ghost: "rgba(87, 166, 110, 0.2)",
    preview: "#dff6e6",
  },
  Z: {
    fill: "#d35d56",
    glow: "rgba(211, 93, 86, 0.36)",
    ghost: "rgba(211, 93, 86, 0.2)",
    preview: "#ffdfda",
  },
  J: {
    fill: "#557bd8",
    glow: "rgba(85, 123, 216, 0.36)",
    ghost: "rgba(85, 123, 216, 0.2)",
    preview: "#dee7ff",
  },
  L: {
    fill: "#df8b4f",
    glow: "rgba(223, 139, 79, 0.36)",
    ghost: "rgba(223, 139, 79, 0.22)",
    preview: "#ffe9d8",
  },
};
