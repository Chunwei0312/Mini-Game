import { useEffect, useEffectEvent, useReducer } from "react";
import {
  clickMonsterReducer,
  createInitialState,
  MOVE_INTERVAL_MS,
  ROUND_SECONDS,
} from "./clickMonsterLogic";
const STORAGE_KEY = "pocket-arcade.click-monster.best-score";

function readBestScore() {
  if (typeof window === "undefined") {
    return 0;
  }

  const rawValue = window.localStorage.getItem(STORAGE_KEY);
  const parsedValue = Number(rawValue);

  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

export function useClickMonster() {
  const reduceState = (state: ReturnType<typeof createInitialState>, action: Parameters<typeof clickMonsterReducer>[1]) =>
    clickMonsterReducer(state, action);
  const [state, dispatch] = useReducer(
    reduceState,
    undefined,
    () => createInitialState(readBestScore()),
  );

  const handleTick = useEffectEvent(() => {
    dispatch({ type: "tick" });
  });

  useEffect(() => {
    if (state.status !== "running") {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      handleTick();
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [state.status]);

  const handleMove = useEffectEvent(() => {
    dispatch({ type: "reposition" });
  });

  useEffect(() => {
    if (state.status !== "running") {
      return undefined;
    }

    const moveId = window.setInterval(() => {
      handleMove();
    }, MOVE_INTERVAL_MS);

    return () => {
      window.clearInterval(moveId);
    };
  }, [state.status]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, String(state.bestScore));
  }, [state.bestScore]);

  return {
    state,
    roundSeconds: ROUND_SECONDS,
    moveIntervalMs: MOVE_INTERVAL_MS,
    startGame: () => dispatch({ type: "start" }),
    resetGame: () => dispatch({ type: "reset" }),
    hitMonster: () => dispatch({ type: "hit" }),
  };
}
