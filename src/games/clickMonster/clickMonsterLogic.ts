import type { ClickMonsterState, Position } from "./types";

export type ClickMonsterAction =
  | { type: "start" }
  | { type: "reset" }
  | { type: "tick" }
  | { type: "reposition" }
  | { type: "hit" };

export const ROUND_SECONDS = 20;
export const MOVE_INTERVAL_MS = 700;

export function randomPosition(): Position {
  return {
    x: 14 + Math.random() * 72,
    y: 16 + Math.random() * 68,
  };
}

export function createInitialState(bestScore = 0, position = randomPosition()): ClickMonsterState {
  return {
    score: 0,
    bestScore,
    timeLeft: ROUND_SECONDS,
    hits: 0,
    status: "idle",
    position,
  };
}

export function clickMonsterReducer(
  state: ClickMonsterState,
  action: ClickMonsterAction,
  nextPosition = randomPosition(),
): ClickMonsterState {
  switch (action.type) {
    case "start":
      return state.status === "idle"
        ? {
            ...createInitialState(state.bestScore, nextPosition),
            status: "running",
          }
        : state;

    case "reset":
      return createInitialState(state.bestScore, nextPosition);

    case "tick":
      if (state.status !== "running") {
        return state;
      }

      if (state.timeLeft <= 1) {
        return {
          ...state,
          timeLeft: 0,
          status: "over",
        };
      }

      return {
        ...state,
        timeLeft: state.timeLeft - 1,
      };

    case "reposition":
      return state.status === "running"
        ? {
            ...state,
            position: nextPosition,
          }
        : state;

    case "hit": {
      if (state.status !== "running") {
        return state;
      }

      const nextScore = state.score + 1;

      return {
        ...state,
        score: nextScore,
        bestScore: Math.max(state.bestScore, nextScore),
        hits: state.hits + 1,
        position: nextPosition,
      };
    }

    default:
      return state;
  }
}
