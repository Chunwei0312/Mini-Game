/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import type { GameId } from "./games/types";
import {
  arcadeSystemReducer,
  ARCADE_SYSTEM_STORAGE_KEY,
  createInitialArcadeState,
  createStoredResult,
  parseStoredArcadeState,
  type ArcadeResultInput,
  type ArcadeState,
} from "./arcadeSystemState";

type ArcadeContextValue = {
  state: ArcadeState;
  recordGameStart: (gameId: GameId) => void;
  recordGameResult: (result: ArcadeResultInput) => void;
  resetSystem: () => void;
};

const ArcadeContext = createContext<ArcadeContextValue | null>(null);

export function ArcadeSystemProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(arcadeSystemReducer, undefined, () => {
    if (typeof window === "undefined") {
      return createInitialArcadeState();
    }

    return parseStoredArcadeState(window.localStorage.getItem(ARCADE_SYSTEM_STORAGE_KEY));
  });

  useEffect(() => {
    window.localStorage.setItem(ARCADE_SYSTEM_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo<ArcadeContextValue>(
    () => ({
      state,
      recordGameStart: (gameId) =>
        dispatch({
          type: "start-session",
          gameId,
          startedAt: new Date().toISOString(),
        }),
      recordGameResult: (result) =>
        dispatch({
          type: "record-result",
          result: createStoredResult(result),
        }),
      resetSystem: () => dispatch({ type: "reset-system" }),
    }),
    [state],
  );

  return <ArcadeContext.Provider value={value}>{children}</ArcadeContext.Provider>;
}

export function useArcadeSystem() {
  const context = useContext(ArcadeContext);

  if (!context) {
    throw new Error("useArcadeSystem must be used within ArcadeSystemProvider.");
  }

  return context;
}
