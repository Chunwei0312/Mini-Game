import { describe, expect, it } from "vitest";
import type { ActivePiece, PieceBlueprint, PieceKey, TetrisState } from "./types";
import {
  clearCompletedLines,
  cloneBlueprint,
  cloneShape,
  createBoard,
  createFreshState,
  drawFromBag,
  getDropDelay,
  getGhostPiece,
  hasCollision,
  scoreForClear,
  tetrisReducer,
} from "./tetrisLogic";

function createBlueprint(key: PieceKey, shape: number[][]): PieceBlueprint {
  return { key, shape };
}

function createActivePiece(key: PieceKey, shape: number[][], x: number, y: number): ActivePiece {
  return { key, shape, x, y };
}

function createState(overrides: Partial<TetrisState> = {}): TetrisState {
  return {
    board: createBoard(),
    active: createActivePiece("O", [[1, 1], [1, 1]], 4, 0),
    next: createBlueprint("T", [[0, 1, 0], [1, 1, 1]]),
    bag: [createBlueprint("I", [[1, 1, 1, 1]])],
    score: 0,
    lines: 0,
    level: 1,
    status: "running",
    lastClear: 0,
    ...overrides,
  };
}

describe("tetrisReducer", () => {
  it("starts a fresh running board from idle", () => {
    const state = createState({ status: "idle" });

    const nextState = tetrisReducer(state, { type: "start" });

    expect(nextState.status).toBe("running");
    expect(nextState.score).toBe(0);
    expect(nextState.lines).toBe(0);
  });

  it("ignores start unless the board is idle", () => {
    const state = createState({ status: "paused" });

    const nextState = tetrisReducer(state, { type: "start" });

    expect(nextState).toBe(state);
  });

  it("moves one row down and adds soft-drop score", () => {
    const state = createState();

    const nextState = tetrisReducer(state, { type: "soft-drop" });

    expect(nextState.active.y).toBe(1);
    expect(nextState.score).toBe(1);
    expect(nextState.lastClear).toBe(0);
  });

  it("blocks movement into occupied cells", () => {
    const board = createBoard();
    board[0][3] = "I";
    const state = createState({
      board,
      active: createActivePiece("O", [[1, 1], [1, 1]], 4, 0),
    });

    const nextState = tetrisReducer(state, { type: "move", dx: -1 });

    expect(nextState).toBe(state);
  });

  it("toggles pause and resume only from active states", () => {
    const runningState = createState({ status: "running" });
    const pausedState = tetrisReducer(runningState, { type: "toggle-pause" });
    const resumedState = tetrisReducer(pausedState, { type: "toggle-pause" });

    expect(pausedState.status).toBe("paused");
    expect(resumedState.status).toBe("running");
    expect(tetrisReducer(createState({ status: "idle" }), { type: "toggle-pause" }).status).toBe("idle");
  });

  it("uses wall kicks when rotating near a wall", () => {
    const state = createState({
      active: createActivePiece("I", [[1, 1, 1, 1]], 7, 0),
    });

    const nextState = tetrisReducer(state, { type: "rotate" });

    expect(nextState.active.shape).toEqual([[1], [1], [1], [1]]);
    expect(nextState.active.x).toBeLessThanOrEqual(9);
    expect(nextState).not.toBe(state);
  });

  it("locks, clears a line, and awards hard-drop plus clear score", () => {
    const board = createBoard();

    for (let columnIndex = 0; columnIndex < 10; columnIndex += 1) {
      if (columnIndex === 4 || columnIndex === 5) {
        continue;
      }

      board[19][columnIndex] = "I";
    }

    const state = createState({
      board,
      active: createActivePiece("O", [[1, 1], [1, 1]], 4, 0),
    });

    const nextState = tetrisReducer(state, { type: "hard-drop" });

    expect(nextState.lines).toBe(1);
    expect(nextState.lastClear).toBe(1);
    expect(nextState.score).toBe(136);
    expect(nextState.status).toBe("running");
    expect(nextState.board[19][4]).toBe("O");
    expect(nextState.board[19][5]).toBe("O");
  });

  it("sets game over when the next spawn is blocked", () => {
    const board = createBoard();
    board[0][4] = "I";
    board[0][5] = "I";
    const state = createState({
      board,
      active: createActivePiece("O", [[1, 1], [1, 1]], 4, 18),
    });

    const nextState = tetrisReducer(state, { type: "tick" });

    expect(nextState.status).toBe("over");
  });

  it("ignores hard drop and tick when not running", () => {
    const pausedState = createState({ status: "paused" });

    expect(tetrisReducer(pausedState, { type: "hard-drop" })).toBe(pausedState);
    expect(tetrisReducer(pausedState, { type: "tick" })).toBe(pausedState);
  });

  it("returns the current state for unknown actions", () => {
    const state = createState();

    expect(tetrisReducer(state, { type: "unknown" } as never)).toBe(state);
  });
});

describe("tetris helpers", () => {
  it("clones shapes and blueprints without sharing nested arrays", () => {
    const shape = [[1, 0], [0, 1]];
    const clonedShape = cloneShape(shape);
    const blueprint = createBlueprint("T", shape);
    const clonedBlueprint = cloneBlueprint(blueprint);

    clonedShape[0][0] = 9;
    clonedBlueprint.shape[1][1] = 7;

    expect(shape[0][0]).toBe(1);
    expect(blueprint.shape[1][1]).toBe(1);
  });

  it("draws from a bag and refills when exhausted", () => {
    const single = [createBlueprint("I", [[1, 1, 1, 1]])];
    const draw = drawFromBag(single);

    expect(draw.piece.key).toBe("I");
    expect(draw.bag.length).toBeGreaterThan(0);
  });

  it("detects collisions, clears rows, and computes ghost/drop helpers", () => {
    const board = createBoard();
    board[19].fill("I");
    board[19][4] = null;
    board[19][5] = null;
    const active = createActivePiece("O", [[1, 1], [1, 1]], 4, 0);

    expect(hasCollision(board, { ...active, y: 18 })).toBe(false);
    expect(hasCollision(board, { ...active, x: -1 })).toBe(true);
    expect(clearCompletedLines(board).cleared).toBe(0);
    expect(getGhostPiece(board, active).y).toBe(18);
    expect(getDropDelay(1)).toBe(760);
    expect(getDropDelay(50)).toBe(130);
    expect(scoreForClear(4, 2)).toBe(1600);
  });

  it("creates a fresh state with expected defaults", () => {
    const state = createFreshState("idle");

    expect(state.status).toBe("idle");
    expect(state.level).toBe(1);
    expect(state.board).toHaveLength(20);
    expect(state.board[0]).toHaveLength(10);
  });
});
