import { useEffect, useReducer } from "react";
import {
  PET_RAISING_STORAGE_KEY,
  parseStoredPetState,
  petRaisingReducer,
  randomPetEvent,
} from "./petRaisingLogic";
import type { PetActionId, PetItemId, PetRaisingState } from "./types";

export function usePetRaising(defaultPetName: string) {
  const reduceState = (
    state: PetRaisingState,
    action: Parameters<typeof petRaisingReducer>[1],
  ) => petRaisingReducer(state, action, randomPetEvent());
  const [state, dispatch] = useReducer(reduceState, undefined, () => {
    if (typeof window === "undefined") {
      return parseStoredPetState(null, defaultPetName);
    }

    return parseStoredPetState(window.localStorage.getItem(PET_RAISING_STORAGE_KEY), defaultPetName);
  });

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(PET_RAISING_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  return {
    state,
    startGame: () => dispatch({ type: "start" }),
    resetGame: () => dispatch({ type: "reset" }),
    performAction: (actionId: PetActionId) => dispatch({ type: "perform-action", actionId }),
    buyItem: (itemId: PetItemId) => dispatch({ type: "buy-item", itemId }),
    consumeItem: (itemId: PetItemId) => dispatch({ type: "use-item", itemId }),
    renamePet: (name: string) => dispatch({ type: "rename-pet", name }),
  };
}
