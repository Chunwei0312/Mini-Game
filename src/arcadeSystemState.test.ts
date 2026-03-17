import { describe, expect, it } from "vitest";
import {
  ARCADE_SYSTEM_STORAGE_KEY,
  arcadeSystemReducer,
  createArcadeResultId,
  createInitialArcadeState,
  createStoredResult,
  isGameId,
  parseStoredArcadeState,
} from "./arcadeSystemState";

describe("arcadeSystemReducer", () => {
  it("tracks game starts at the system level", () => {
    const state = createInitialArcadeState();

    const nextState = arcadeSystemReducer(state, {
      type: "start-session",
      gameId: "tetris",
      startedAt: "2026-03-16T12:00:00.000Z",
    });

    expect(nextState.totalRuns).toBe(1);
    expect(nextState.lastPlayedGameId).toBe("tetris");
    expect(nextState.records.tetris.runs).toBe(1);
    expect(nextState.records.tetris.lastPlayedAt).toBe("2026-03-16T12:00:00.000Z");
  });

  it("stores best records and recent results for completed runs", () => {
    const startedState = arcadeSystemReducer(createInitialArcadeState(), {
      type: "start-session",
      gameId: "click-monster",
      startedAt: "2026-03-16T12:00:00.000Z",
    });

    const result = createStoredResult(
      {
        gameId: "click-monster",
        score: 18,
        hits: 18,
      },
      "2026-03-16T12:01:00.000Z",
      "abc123",
    );

    const nextState = arcadeSystemReducer(startedState, {
      type: "record-result",
      result,
    });

    expect(nextState.records["click-monster"].completedRuns).toBe(1);
    expect(nextState.records["click-monster"].bestScore).toBe(18);
    expect(nextState.records["click-monster"].bestHits).toBe(18);
    expect(nextState.recentResults[0]).toEqual(result);
  });

  it("tracks tetris-specific best score, lines, and level", () => {
    const result = createStoredResult(
      {
        gameId: "tetris",
        score: 4200,
        lines: 12,
        level: 3,
      },
      "2026-03-16T12:01:00.000Z",
      "ttt111",
    );

    const nextState = arcadeSystemReducer(createInitialArcadeState(), {
      type: "record-result",
      result,
    });

    expect(nextState.records.tetris.completedRuns).toBe(1);
    expect(nextState.records.tetris.bestScore).toBe(4200);
    expect(nextState.records.tetris.bestLines).toBe(12);
    expect(nextState.records.tetris.bestLevel).toBe(3);
  });

  it("tracks pet-raising day, stage, and bond records", () => {
    const result = createStoredResult(
      {
        gameId: "pet-raising",
        score: 640,
        days: 5,
        stage: 3,
        bond: 51,
      },
      "2026-03-16T12:05:00.000Z",
      "pet123",
    );

    const nextState = arcadeSystemReducer(createInitialArcadeState(), {
      type: "record-result",
      result,
    });

    expect(nextState.records["pet-raising"].completedRuns).toBe(1);
    expect(nextState.records["pet-raising"].bestScore).toBe(640);
    expect(nextState.records["pet-raising"].bestDays).toBe(5);
    expect(nextState.records["pet-raising"].bestStage).toBe(3);
    expect(nextState.records["pet-raising"].bestBond).toBe(51);
  });

  it("resets the system back to the initial state", () => {
    const state = arcadeSystemReducer(createInitialArcadeState(), {
      type: "start-session",
      gameId: "tetris",
      startedAt: "2026-03-16T12:00:00.000Z",
    });

    const nextState = arcadeSystemReducer(state, { type: "reset-system" });

    expect(nextState).toEqual(createInitialArcadeState());
  });

  it("returns the current state for unknown actions", () => {
    const state = createInitialArcadeState();

    expect(arcadeSystemReducer(state, { type: "unknown" } as never)).toBe(state);
  });
});

describe("parseStoredArcadeState", () => {
  it("falls back to the initial state for invalid payloads", () => {
    expect(parseStoredArcadeState("not-json")).toEqual(createInitialArcadeState());
    expect(parseStoredArcadeState(null)).toEqual(createInitialArcadeState());
  });

  it("parses valid stored state and filters invalid recent results", () => {
    const rawValue = JSON.stringify({
      totalRuns: 3,
      lastPlayedGameId: "tetris",
      lastPlayedAt: "2026-03-16T12:00:00.000Z",
      records: {
        tetris: {
          runs: 2,
          completedRuns: 1,
          lastPlayedAt: "2026-03-16T12:00:00.000Z",
          lastFinishedAt: "2026-03-16T12:02:00.000Z",
          bestScore: 1200,
          bestLines: 8,
          bestLevel: 2,
          bestHits: 0,
          bestDays: 0,
          bestStage: 0,
          bestBond: 0,
        },
        "click-monster": {
          runs: 1,
          completedRuns: 1,
          lastPlayedAt: "2026-03-16T12:10:00.000Z",
          lastFinishedAt: "2026-03-16T12:11:00.000Z",
          bestScore: 22,
          bestLines: 0,
          bestLevel: 0,
          bestHits: 22,
          bestDays: 0,
          bestStage: 0,
          bestBond: 0,
        },
        "pet-raising": {
          runs: 2,
          completedRuns: 1,
          lastPlayedAt: "2026-03-16T12:15:00.000Z",
          lastFinishedAt: "2026-03-16T12:22:00.000Z",
          bestScore: 640,
          bestLines: 0,
          bestLevel: 0,
          bestHits: 0,
          bestDays: 5,
          bestStage: 3,
          bestBond: 51,
        },
      },
      recentResults: [
        {
          id: "good-1",
          gameId: "tetris",
          finishedAt: "2026-03-16T12:02:00.000Z",
          score: 1200,
          lines: 8,
          level: 2,
        },
        {
          id: "bad-1",
          gameId: "missing",
          finishedAt: "2026-03-16T12:03:00.000Z",
          score: 10,
        },
      ],
    });

    const parsedState = parseStoredArcadeState(rawValue);

    expect(parsedState.totalRuns).toBe(3);
    expect(parsedState.records.tetris.bestLines).toBe(8);
    expect(parsedState.records["click-monster"].bestHits).toBe(22);
    expect(parsedState.records["pet-raising"].bestStage).toBe(3);
    expect(parsedState.recentResults).toHaveLength(1);
  });
});

describe("arcade system helpers", () => {
  it("creates deterministic result ids and stored results", () => {
    const id = createArcadeResultId("tetris", "2026-03-16T12:00:00.000Z", "token1");
    const result = createStoredResult(
      {
        gameId: "click-monster",
        score: 9,
        hits: 9,
      },
      "2026-03-16T12:01:00.000Z",
      "token2",
    );

    expect(id).toBe("tetris-2026-03-16T12:00:00.000Z-token1");
    expect(result.id).toBe("click-monster-2026-03-16T12:01:00.000Z-token2");
    expect(result.finishedAt).toBe("2026-03-16T12:01:00.000Z");
  });

  it("creates pet-raising results with the new game id", () => {
    const result = createStoredResult(
      {
        gameId: "pet-raising",
        score: 712,
        days: 4,
        stage: 3,
        bond: 47,
      },
      "2026-03-16T12:08:00.000Z",
      "pet777",
    );

    expect(result.id).toBe("pet-raising-2026-03-16T12:08:00.000Z-pet777");
    expect(result.gameId).toBe("pet-raising");
  });

  it("recognizes valid game ids and exposes the storage key", () => {
    expect(isGameId("tetris")).toBe(true);
    expect(isGameId("click-monster")).toBe(true);
    expect(isGameId("pet-raising")).toBe(true);
    expect(isGameId("missing")).toBe(false);
    expect(ARCADE_SYSTEM_STORAGE_KEY).toBe("pocket-arcade.system");
  });
});
