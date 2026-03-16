import { describe, expect, it } from "vitest";
import {
  clickMonsterReducer,
  createInitialState,
  MOVE_INTERVAL_MS,
  randomPosition,
  ROUND_SECONDS,
} from "./clickMonsterLogic";

describe("clickMonsterReducer", () => {
  it("starts a fresh running round from idle", () => {
    const state = createInitialState(12, { x: 24, y: 36 });

    const nextState = clickMonsterReducer(state, { type: "start" }, { x: 80, y: 60 });

    expect(nextState.status).toBe("running");
    expect(nextState.score).toBe(0);
    expect(nextState.bestScore).toBe(12);
    expect(nextState.position).toEqual({ x: 80, y: 60 });
  });

  it("ignores start unless the round is idle", () => {
    const state = {
      ...createInitialState(12, { x: 24, y: 36 }),
      status: "over" as const,
      score: 5,
      hits: 5,
    };

    const nextState = clickMonsterReducer(state, { type: "start" }, { x: 80, y: 60 });

    expect(nextState).toBe(state);
  });

  it("registers a hit, updates best score, and repositions the target", () => {
    const state = {
      ...createInitialState(3, { x: 24, y: 36 }),
      status: "running" as const,
      score: 3,
      hits: 3,
    };

    const nextState = clickMonsterReducer(state, { type: "hit" }, { x: 80, y: 60 });

    expect(nextState.score).toBe(4);
    expect(nextState.bestScore).toBe(4);
    expect(nextState.hits).toBe(4);
    expect(nextState.position).toEqual({ x: 80, y: 60 });
  });

  it("finishes the round cleanly when the timer reaches zero", () => {
    const state = {
      ...createInitialState(0, { x: 20, y: 30 }),
      status: "running" as const,
      timeLeft: 1,
    };

    const nextState = clickMonsterReducer(state, { type: "tick" }, { x: 40, y: 50 });

    expect(nextState.timeLeft).toBe(0);
    expect(nextState.status).toBe("over");
  });

  it("counts down normally while the round is running", () => {
    const state = {
      ...createInitialState(0, { x: 20, y: 30 }),
      status: "running" as const,
      timeLeft: 7,
    };

    const nextState = clickMonsterReducer(state, { type: "tick" }, { x: 40, y: 50 });

    expect(nextState.timeLeft).toBe(6);
    expect(nextState.status).toBe("running");
  });

  it("resets back to idle while preserving the best score", () => {
    const state = {
      ...createInitialState(12, { x: 24, y: 36 }),
      status: "running" as const,
      score: 9,
      hits: 9,
    };

    const nextState = clickMonsterReducer(state, { type: "reset" }, { x: 50, y: 55 });

    expect(nextState.status).toBe("idle");
    expect(nextState.bestScore).toBe(12);
    expect(nextState.score).toBe(0);
    expect(nextState.timeLeft).toBe(ROUND_SECONDS);
    expect(nextState.position).toEqual({ x: 50, y: 55 });
  });

  it("only repositions while running", () => {
    const idleState = createInitialState(0, { x: 24, y: 36 });
    const runningState = { ...idleState, status: "running" as const };

    expect(clickMonsterReducer(idleState, { type: "reposition" }, { x: 80, y: 60 })).toBe(idleState);
    expect(clickMonsterReducer(runningState, { type: "reposition" }, { x: 80, y: 60 }).position).toEqual({
      x: 80,
      y: 60,
    });
  });

  it("ignores tick and hit while not running", () => {
    const idleState = createInitialState(4, { x: 24, y: 36 });

    expect(clickMonsterReducer(idleState, { type: "tick" }, { x: 80, y: 60 })).toBe(idleState);
    expect(clickMonsterReducer(idleState, { type: "hit" }, { x: 80, y: 60 })).toBe(idleState);
  });

  it("returns the current state for unknown actions", () => {
    const state = createInitialState(4, { x: 24, y: 36 });

    expect(clickMonsterReducer(state, { type: "unknown" } as never, { x: 80, y: 60 })).toBe(state);
  });
});

describe("clickMonster helpers", () => {
  it("creates bounded random positions and exports round constants", () => {
    const position = randomPosition();

    expect(position.x).toBeGreaterThanOrEqual(14);
    expect(position.x).toBeLessThanOrEqual(86);
    expect(position.y).toBeGreaterThanOrEqual(16);
    expect(position.y).toBeLessThanOrEqual(84);
    expect(MOVE_INTERVAL_MS).toBe(700);
    expect(ROUND_SECONDS).toBe(20);
  });
});
