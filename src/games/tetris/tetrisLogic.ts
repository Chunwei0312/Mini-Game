import type { ActivePiece, Board, PieceBlueprint, TetrisState } from "./types";
import { BOARD_COLS, BOARD_ROWS } from "./types";

export type TetrisAction =
  | { type: "start" }
  | { type: "reset" }
  | { type: "toggle-pause" }
  | { type: "move"; dx: -1 | 1 }
  | { type: "rotate" }
  | { type: "soft-drop" }
  | { type: "hard-drop" }
  | { type: "tick" };

const TETROMINOES: PieceBlueprint[] = [
  { key: "I", shape: [[1, 1, 1, 1]] },
  { key: "O", shape: [[1, 1], [1, 1]] },
  { key: "T", shape: [[0, 1, 0], [1, 1, 1]] },
  { key: "S", shape: [[0, 1, 1], [1, 1, 0]] },
  { key: "Z", shape: [[1, 1, 0], [0, 1, 1]] },
  { key: "J", shape: [[1, 0, 0], [1, 1, 1]] },
  { key: "L", shape: [[0, 0, 1], [1, 1, 1]] },
];

export function cloneShape(shape: number[][]) {
  return shape.map((row) => [...row]);
}

export function cloneBlueprint(piece: PieceBlueprint): PieceBlueprint {
  return {
    ...piece,
    shape: cloneShape(piece.shape),
  };
}

export function createBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () => Array.from({ length: BOARD_COLS }, () => null));
}

export function shuffleBag() {
  const nextBag = TETROMINOES.map(cloneBlueprint);

  for (let index = nextBag.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [nextBag[index], nextBag[swapIndex]] = [nextBag[swapIndex], nextBag[index]];
  }

  return nextBag;
}

export function drawFromBag(currentBag: PieceBlueprint[]) {
  const bag = currentBag.length === 0 ? shuffleBag() : [...currentBag];
  const piece = bag[0];

  if (!piece) {
    throw new Error("Tetris bag is unexpectedly empty.");
  }

  const remaining = bag.slice(1);

  return {
    piece: cloneBlueprint(piece),
    bag: remaining.length > 0 ? remaining : shuffleBag(),
  };
}

export function spawnPiece(piece: PieceBlueprint): ActivePiece {
  const width = piece.shape[0]?.length ?? 0;

  return {
    ...cloneBlueprint(piece),
    x: Math.floor((BOARD_COLS - width) / 2),
    y: 0,
  };
}

export function rotateClockwise(shape: number[][]) {
  return shape[0].map((_, columnIndex) => shape.map((row) => row[columnIndex]).reverse());
}

export function hasCollision(board: Board, piece: ActivePiece, nextShape = piece.shape) {
  for (let rowIndex = 0; rowIndex < nextShape.length; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < nextShape[rowIndex].length; columnIndex += 1) {
      if (!nextShape[rowIndex][columnIndex]) {
        continue;
      }

      const x = piece.x + columnIndex;
      const y = piece.y + rowIndex;

      if (x < 0 || x >= BOARD_COLS || y < 0 || y >= BOARD_ROWS) {
        return true;
      }

      if (board[y][x] !== null) {
        return true;
      }
    }
  }

  return false;
}

export function mergePiece(board: Board, piece: ActivePiece) {
  const merged = board.map((row) => [...row]);

  piece.shape.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      if (!cell) {
        return;
      }

      merged[piece.y + rowIndex][piece.x + columnIndex] = piece.key;
    });
  });

  return merged;
}

export function clearCompletedLines(board: Board) {
  const remainingRows = board.filter((row) => row.some((cell) => cell === null));
  const cleared = BOARD_ROWS - remainingRows.length;

  const nextBoard: Board = [
    ...Array.from({ length: cleared }, () => Array.from({ length: BOARD_COLS }, () => null)),
    ...remainingRows,
  ];

  return {
    board: nextBoard,
    cleared,
  };
}

export function scoreForClear(cleared: number, level: number) {
  if (cleared === 1) {
    return 100 * level;
  }

  if (cleared === 2) {
    return 300 * level;
  }

  if (cleared === 3) {
    return 500 * level;
  }

  if (cleared >= 4) {
    return 800 * level;
  }

  return 0;
}

export function getLevel(lines: number) {
  return Math.floor(lines / 10) + 1;
}

export function createFreshState(status: TetrisState["status"]): TetrisState {
  const firstDraw = drawFromBag([]);
  const secondDraw = drawFromBag(firstDraw.bag);

  return {
    board: createBoard(),
    active: spawnPiece(firstDraw.piece),
    next: secondDraw.piece,
    bag: secondDraw.bag,
    score: 0,
    lines: 0,
    level: 1,
    status,
    lastClear: 0,
  };
}

export function lockActivePiece(state: TetrisState, piece: ActivePiece, bonusScore = 0): TetrisState {
  const mergedBoard = mergePiece(state.board, piece);
  const { board, cleared } = clearCompletedLines(mergedBoard);
  const nextLines = state.lines + cleared;
  const nextLevel = getLevel(nextLines);
  const nextDraw = drawFromBag(state.bag);
  const nextActive = spawnPiece(state.next);
  const nextScore = state.score + scoreForClear(cleared, state.level) + bonusScore;
  const nextState: TetrisState = {
    board,
    active: nextActive,
    next: nextDraw.piece,
    bag: nextDraw.bag,
    score: nextScore,
    lines: nextLines,
    level: nextLevel,
    status: "running",
    lastClear: cleared,
  };

  if (hasCollision(board, nextActive)) {
    return {
      ...nextState,
      status: "over",
    };
  }

  return nextState;
}

export function advanceOneRow(state: TetrisState, reward = 0): TetrisState {
  const candidate: ActivePiece = {
    ...state.active,
    y: state.active.y + 1,
  };

  if (!hasCollision(state.board, candidate)) {
    return {
      ...state,
      active: candidate,
      score: state.score + reward,
      lastClear: 0,
    };
  }

  return lockActivePiece(state, state.active);
}

export function getGhostPiece(board: Board, active: ActivePiece) {
  let ghost = active;

  while (true) {
    const candidate = { ...ghost, y: ghost.y + 1 };

    if (hasCollision(board, candidate)) {
      return ghost;
    }

    ghost = candidate;
  }
}

export function getDropDelay(level: number) {
  return Math.max(130, 760 - (level - 1) * 55);
}

export function tetrisReducer(state: TetrisState, action: TetrisAction): TetrisState {
  switch (action.type) {
    case "start":
      return state.status === "idle" ? createFreshState("running") : state;

    case "reset":
      return createFreshState("idle");

    case "toggle-pause":
      if (state.status === "running") {
        return {
          ...state,
          status: "paused",
        };
      }

      if (state.status === "paused") {
        return {
          ...state,
          status: "running",
        };
      }

      return state;

    case "move": {
      if (state.status !== "running") {
        return state;
      }

      const shiftedPiece: ActivePiece = {
        ...state.active,
        x: state.active.x + action.dx,
      };

      return hasCollision(state.board, shiftedPiece)
        ? state
        : {
            ...state,
            active: shiftedPiece,
            lastClear: 0,
          };
    }

    case "rotate": {
      if (state.status !== "running") {
        return state;
      }

      const rotatedShape = rotateClockwise(state.active.shape);
      const offsets = [0, -1, 1, -2, 2];

      for (const offset of offsets) {
        const rotatedPiece: ActivePiece = {
          ...state.active,
          x: state.active.x + offset,
          shape: rotatedShape,
        };

        if (!hasCollision(state.board, rotatedPiece, rotatedShape)) {
          return {
            ...state,
            active: rotatedPiece,
            lastClear: 0,
          };
        }
      }

      return state;
    }

    case "soft-drop":
      return state.status === "running" ? advanceOneRow(state, 1) : state;

    case "hard-drop": {
      if (state.status !== "running") {
        return state;
      }

      let droppedPiece = state.active;
      let distance = 0;

      while (true) {
        const candidate = { ...droppedPiece, y: droppedPiece.y + 1 };

        if (hasCollision(state.board, candidate)) {
          break;
        }

        droppedPiece = candidate;
        distance += 1;
      }

      return lockActivePiece(state, droppedPiece, distance * 2);
    }

    case "tick":
      return state.status === "running" ? advanceOneRow(state) : state;

    default:
      return state;
  }
}
