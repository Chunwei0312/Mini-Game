import { useEffect, useEffectEvent, useReducer } from "react";
import {
  createFreshState,
  getDropDelay,
  getGhostPiece,
  tetrisReducer,
} from "./tetrisLogic";

export function useTetris() {
  const [state, dispatch] = useReducer(tetrisReducer, undefined, () => createFreshState("idle"));
  const dropDelay = getDropDelay(state.level);
  const ghost = getGhostPiece(state.board, state.active);

  const handleTick = useEffectEvent(() => {
    dispatch({ type: "tick" });
  });

  useEffect(() => {
    if (state.status !== "running") {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      handleTick();
    }, dropDelay);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [dropDelay, state.status]);

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key.toLowerCase() === "p") {
      event.preventDefault();
      dispatch({ type: "toggle-pause" });
      return;
    }

    if (event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      dispatch({ type: "hard-drop" });
      return;
    }

    if (state.status !== "running") {
      return;
    }

    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        dispatch({ type: "move", dx: -1 });
        break;
      case "ArrowRight":
        event.preventDefault();
        dispatch({ type: "move", dx: 1 });
        break;
      case "ArrowUp":
      case "x":
      case "X":
        event.preventDefault();
        dispatch({ type: "rotate" });
        break;
      case "ArrowDown":
        event.preventDefault();
        dispatch({ type: "soft-drop" });
        break;
      default:
        break;
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      handleKeyDown(event);
    };

    window.addEventListener("keydown", listener);

    return () => {
      window.removeEventListener("keydown", listener);
    };
  }, []);

  return {
    state,
    ghost,
    dropDelay,
    startGame: () => dispatch({ type: "start" }),
    resetGame: () => dispatch({ type: "reset" }),
    togglePause: () => dispatch({ type: "toggle-pause" }),
  };
}
