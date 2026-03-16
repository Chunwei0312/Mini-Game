import type { GameDefinition, GameId } from "./types";
import ClickMonsterGame from "./clickMonster/ClickMonsterGame";
import TetrisGame from "./tetris/TetrisGame";

const gameMap: Record<GameId, GameDefinition> = {
  tetris: {
    id: "tetris",
    component: TetrisGame,
  },
  "click-monster": {
    id: "click-monster",
    component: ClickMonsterGame,
  },
};

export const games: GameDefinition[] = Object.values(gameMap);

export function isGameId(value: string): value is GameId {
  return value in gameMap;
}

export function findGameById(id: GameId | null) {
  if (!id) {
    return null;
  }

  return gameMap[id] ?? null;
}

export type { GameDefinition, GameId, GameScreenProps } from "./types";
