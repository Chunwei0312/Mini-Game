import type { GameId } from "./games/types";

export type TetrisArcadeResult = {
  id: string;
  gameId: "tetris";
  finishedAt: string;
  score: number;
  lines: number;
  level: number;
};

export type ClickMonsterArcadeResult = {
  id: string;
  gameId: "click-monster";
  finishedAt: string;
  score: number;
  hits: number;
};

export type PetRaisingArcadeResult = {
  id: string;
  gameId: "pet-raising";
  finishedAt: string;
  score: number;
  days: number;
  stage: number;
  bond: number;
};

export type ArcadeResult =
  | TetrisArcadeResult
  | ClickMonsterArcadeResult
  | PetRaisingArcadeResult;

export type ArcadeResultInput =
  | Omit<TetrisArcadeResult, "id" | "finishedAt">
  | Omit<ClickMonsterArcadeResult, "id" | "finishedAt">
  | Omit<PetRaisingArcadeResult, "id" | "finishedAt">;

export type GameRecord = {
  runs: number;
  completedRuns: number;
  lastPlayedAt: string | null;
  lastFinishedAt: string | null;
  bestScore: number;
  bestLines: number;
  bestLevel: number;
  bestHits: number;
  bestDays: number;
  bestStage: number;
  bestBond: number;
};

export type ArcadeState = {
  totalRuns: number;
  lastPlayedGameId: GameId | null;
  lastPlayedAt: string | null;
  records: Record<GameId, GameRecord>;
  recentResults: ArcadeResult[];
};

export type ArcadeAction =
  | { type: "start-session"; gameId: GameId; startedAt: string }
  | { type: "record-result"; result: ArcadeResult }
  | { type: "reset-system" };

export const ARCADE_SYSTEM_STORAGE_KEY = "pocket-arcade.system";
export const RECENT_RESULTS_LIMIT = 6;

export function createGameRecord(): GameRecord {
  return {
    runs: 0,
    completedRuns: 0,
    lastPlayedAt: null,
    lastFinishedAt: null,
    bestScore: 0,
    bestLines: 0,
    bestLevel: 0,
    bestHits: 0,
    bestDays: 0,
    bestStage: 0,
    bestBond: 0,
  };
}

export function createInitialArcadeState(): ArcadeState {
  return {
    totalRuns: 0,
    lastPlayedGameId: null,
    lastPlayedAt: null,
    records: {
      tetris: createGameRecord(),
      "click-monster": createGameRecord(),
      "pet-raising": createGameRecord(),
    },
    recentResults: [],
  };
}

export function isGameId(value: unknown): value is GameId {
  return value === "tetris" || value === "click-monster" || value === "pet-raising";
}

function readNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function readStringOrNull(value: unknown) {
  return typeof value === "string" ? value : null;
}

function normalizeRecord(value: unknown): GameRecord {
  if (!value || typeof value !== "object") {
    return createGameRecord();
  }

  const record = value as Record<string, unknown>;

  return {
    runs: readNumber(record.runs),
    completedRuns: readNumber(record.completedRuns),
    lastPlayedAt: readStringOrNull(record.lastPlayedAt),
    lastFinishedAt: readStringOrNull(record.lastFinishedAt),
    bestScore: readNumber(record.bestScore),
    bestLines: readNumber(record.bestLines),
    bestLevel: readNumber(record.bestLevel),
    bestHits: readNumber(record.bestHits),
    bestDays: readNumber(record.bestDays),
    bestStage: readNumber(record.bestStage),
    bestBond: readNumber(record.bestBond),
  };
}

function normalizeResult(value: unknown): ArcadeResult | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const result = value as Record<string, unknown>;

  if (!isGameId(result.gameId) || typeof result.id !== "string" || typeof result.finishedAt !== "string") {
    return null;
  }

  if (result.gameId === "tetris") {
    return {
      id: result.id,
      gameId: "tetris",
      finishedAt: result.finishedAt,
      score: readNumber(result.score),
      lines: readNumber(result.lines),
      level: readNumber(result.level),
    };
  }

  if (result.gameId === "click-monster") {
    return {
      id: result.id,
      gameId: "click-monster",
      finishedAt: result.finishedAt,
      score: readNumber(result.score),
      hits: readNumber(result.hits),
    };
  }

  return {
    id: result.id,
    gameId: "pet-raising",
    finishedAt: result.finishedAt,
    score: readNumber(result.score),
    days: readNumber(result.days),
    stage: readNumber(result.stage),
    bond: readNumber(result.bond),
  };
}

export function parseStoredArcadeState(rawValue: string | null): ArcadeState {
  if (!rawValue) {
    return createInitialArcadeState();
  }

  try {
    const parsedValue = JSON.parse(rawValue) as Record<string, unknown>;
    const recentResults = Array.isArray(parsedValue.recentResults)
      ? parsedValue.recentResults
          .map((item) => normalizeResult(item))
          .filter((item): item is ArcadeResult => item !== null)
          .slice(0, RECENT_RESULTS_LIMIT)
      : [];

    return {
      totalRuns: readNumber(parsedValue.totalRuns),
      lastPlayedGameId: isGameId(parsedValue.lastPlayedGameId) ? parsedValue.lastPlayedGameId : null,
      lastPlayedAt: readStringOrNull(parsedValue.lastPlayedAt),
      records: {
        tetris: normalizeRecord(parsedValue.records && (parsedValue.records as Record<string, unknown>).tetris),
        "click-monster": normalizeRecord(
          parsedValue.records && (parsedValue.records as Record<string, unknown>)["click-monster"],
        ),
        "pet-raising": normalizeRecord(
          parsedValue.records && (parsedValue.records as Record<string, unknown>)["pet-raising"],
        ),
      },
      recentResults,
    };
  } catch {
    return createInitialArcadeState();
  }
}

export function createArcadeResultId(gameId: GameId, finishedAt: string, token: string) {
  return `${gameId}-${finishedAt}-${token}`;
}

export function createStoredResult(
  result: ArcadeResultInput,
  finishedAt = new Date().toISOString(),
  token = Math.random().toString(36).slice(2, 8),
): ArcadeResult {
  return {
    ...result,
    id: createArcadeResultId(result.gameId, finishedAt, token),
    finishedAt,
  } as ArcadeResult;
}

export function arcadeSystemReducer(state: ArcadeState, action: ArcadeAction): ArcadeState {
  switch (action.type) {
    case "start-session": {
      const nextRecord: GameRecord = {
        ...state.records[action.gameId],
        runs: state.records[action.gameId].runs + 1,
        lastPlayedAt: action.startedAt,
      };

      return {
        ...state,
        totalRuns: state.totalRuns + 1,
        lastPlayedGameId: action.gameId,
        lastPlayedAt: action.startedAt,
        records: {
          ...state.records,
          [action.gameId]: nextRecord,
        },
      };
    }

    case "record-result": {
      const baseRecord = state.records[action.result.gameId];
      let nextRecord: GameRecord;

      switch (action.result.gameId) {
        case "tetris":
          nextRecord = {
            ...baseRecord,
            completedRuns: baseRecord.completedRuns + 1,
            lastFinishedAt: action.result.finishedAt,
            bestScore: Math.max(baseRecord.bestScore, action.result.score),
            bestLines: Math.max(baseRecord.bestLines, action.result.lines),
            bestLevel: Math.max(baseRecord.bestLevel, action.result.level),
          };
          break;

        case "click-monster":
          nextRecord = {
            ...baseRecord,
            completedRuns: baseRecord.completedRuns + 1,
            lastFinishedAt: action.result.finishedAt,
            bestScore: Math.max(baseRecord.bestScore, action.result.score),
            bestHits: Math.max(baseRecord.bestHits, action.result.hits),
          };
          break;

        case "pet-raising":
          nextRecord = {
            ...baseRecord,
            completedRuns: baseRecord.completedRuns + 1,
            lastFinishedAt: action.result.finishedAt,
            bestScore: Math.max(baseRecord.bestScore, action.result.score),
            bestDays: Math.max(baseRecord.bestDays, action.result.days),
            bestStage: Math.max(baseRecord.bestStage, action.result.stage),
            bestBond: Math.max(baseRecord.bestBond, action.result.bond),
          };
          break;
      }

      return {
        ...state,
        records: {
          ...state.records,
          [action.result.gameId]: nextRecord,
        },
        recentResults: [action.result, ...state.recentResults].slice(0, RECENT_RESULTS_LIMIT),
      };
    }

    case "reset-system":
      return createInitialArcadeState();

    default:
      return state;
  }
}
