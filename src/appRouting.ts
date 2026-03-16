import { isGameId, type GameId } from "./games";

export type RouteState =
  | { kind: "home" }
  | { kind: "game"; gameId: GameId }
  | { kind: "not-found" };

export function parseHashRoute(hash: string): RouteState {
  const route = hash.replace(/^#\/?/, "").trim();

  if (!route) {
    return { kind: "home" };
  }

  return isGameId(route) ? { kind: "game", gameId: route } : { kind: "not-found" };
}

export function createHashPath(gameId: GameId | null) {
  return gameId ? `#/${gameId}` : "#/";
}
