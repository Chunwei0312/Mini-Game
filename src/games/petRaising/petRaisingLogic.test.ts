import { describe, expect, it } from "vitest";
import type { PetRaisingState } from "./types";
import {
  canBuyPetItem,
  canPerformPetAction,
  canUsePetItem,
  calculatePetScore,
  createFreshPetState,
  EVENT_DAY_INTERVAL,
  getDailyAllowance,
  getInventoryTotal,
  getPetCondition,
  getPetStage,
  GRADUATION_BOND,
  GRADUATION_GROWTH,
  parseStoredPetState,
  petRaisingReducer,
  sanitizePetName,
} from "./petRaisingLogic";

function createRunningState(overrides: Partial<PetRaisingState> = {}): PetRaisingState {
  return {
    ...createFreshPetState("running", "Comet"),
    ...overrides,
  };
}

describe("petRaisingReducer", () => {
  it("starts a fresh running state from idle while preserving the chosen name", () => {
    const state = createFreshPetState("idle", "Luma");

    const nextState = petRaisingReducer(state, { type: "start" });

    expect(nextState.status).toBe("running");
    expect(nextState.day).toBe(1);
    expect(nextState.phase).toBe("morning");
    expect(nextState.coins).toBe(24);
    expect(nextState.petName).toBe("Luma");
  });

  it("applies an action, advances the clock, and records the action in the journal", () => {
    const state = createRunningState();

    const nextState = petRaisingReducer(state, { type: "perform-action", actionId: "feed" }, "cozy-nap");

    expect(nextState.phase).toBe("afternoon");
    expect(nextState.turnsTaken).toBe(1);
    expect(nextState.coins).toBe(18);
    expect(nextState.satiety).toBe(90);
    expect(nextState.bond).toBe(14);
    expect(nextState.growth).toBe(4);
    expect(nextState.journal[0]).toMatchObject({
      kind: "action",
      actionId: "feed",
      day: 1,
      phase: "morning",
    });
  });

  it("grants a new-day allowance and applies scheduled habitat events", () => {
    const state = createRunningState({
      day: EVENT_DAY_INTERVAL - 1,
      phase: "night",
      turnsTaken: 3,
      growth: 42,
      coins: 10,
    });

    const nextState = petRaisingReducer(state, { type: "perform-action", actionId: "rest" }, "bonus-coins");

    expect(nextState.day).toBe(EVENT_DAY_INTERVAL);
    expect(nextState.phase).toBe("morning");
    expect(nextState.coins).toBe(40);
    expect(nextState.lastEvent).toBe("bonus-coins");
    expect(nextState.journal[0]).toMatchObject({
      kind: "event",
      eventId: "bonus-coins",
      day: EVENT_DAY_INTERVAL,
      phase: "morning",
    });
    expect(nextState.journal[1]).toMatchObject({
      kind: "action",
      actionId: "rest",
    });
  });

  it("lets the player buy and use shop items without advancing the day clock", () => {
    const boughtState = petRaisingReducer(createRunningState(), { type: "buy-item", itemId: "snack" });

    expect(boughtState.coins).toBe(16);
    expect(boughtState.inventory.snack).toBe(1);
    expect(boughtState.phase).toBe("morning");
    expect(boughtState.turnsTaken).toBe(0);
    expect(boughtState.journal[0]).toMatchObject({
      kind: "item",
      mode: "buy",
      itemId: "snack",
    });

    const usedState = petRaisingReducer(
      {
        ...boughtState,
        satiety: 50,
        mood: 40,
      },
      { type: "use-item", itemId: "snack" },
    );

    expect(usedState.inventory.snack).toBe(0);
    expect(usedState.satiety).toBe(70);
    expect(usedState.mood).toBe(44);
    expect(usedState.phase).toBe("morning");
    expect(usedState.journal[0]).toMatchObject({
      kind: "item",
      mode: "use",
      itemId: "snack",
    });
  });

  it("renames the companion with sanitized input", () => {
    const state = createRunningState({
      petName: "Nova",
    });

    const nextState = petRaisingReducer(state, {
      type: "rename-pet",
      name: "   Moon   Bean   ",
    });

    expect(nextState.petName).toBe("Moon Bean");
  });

  it("graduates the companion when growth and bond goals are met", () => {
    const state = createRunningState({
      growth: GRADUATION_GROWTH - 8,
      bond: GRADUATION_BOND - 2,
      satiety: 90,
      energy: 90,
      mood: 90,
      cleanliness: 90,
    });

    const nextState = petRaisingReducer(state, { type: "perform-action", actionId: "train" }, "growth-spurt");

    expect(nextState.status).toBe("graduated");
    expect(nextState.growth).toBeGreaterThanOrEqual(GRADUATION_GROWTH);
    expect(nextState.bond).toBeGreaterThanOrEqual(GRADUATION_BOND);
  });

  it("ends the run when a core need reaches zero", () => {
    const state = createRunningState({
      energy: 4,
    });

    const nextState = petRaisingReducer(state, { type: "perform-action", actionId: "train" }, "bonus-coins");

    expect(nextState.status).toBe("over");
    expect(nextState.energy).toBe(0);
  });

  it("ignores unavailable actions and items", () => {
    const idleState = createFreshPetState();
    const brokeState = createRunningState({ coins: 0 });
    const emptyBagState = createRunningState();

    expect(petRaisingReducer(idleState, { type: "perform-action", actionId: "play" }, "bonus-coins")).toBe(
      idleState,
    );
    expect(petRaisingReducer(brokeState, { type: "buy-item", itemId: "snack" }, "bonus-coins")).toBe(
      brokeState,
    );
    expect(petRaisingReducer(emptyBagState, { type: "use-item", itemId: "tonic" }, "bonus-coins")).toBe(
      emptyBagState,
    );
  });
});

describe("pet raising helpers", () => {
  it("parses stored state safely and filters invalid journal entries", () => {
    const rawValue = JSON.stringify({
      status: "running",
      petName: "Orbit",
      day: 3,
      phase: "evening",
      turnsTaken: 9,
      journalCursor: 14,
      growth: 56,
      satiety: 62,
      energy: 48,
      mood: 71,
      cleanliness: 39,
      bond: 33,
      coins: 14,
      inventory: {
        snack: 2,
        soap: 1,
        tonic: 0,
      },
      lastAction: "clean",
      lastEvent: "bonus-coins",
      journal: [
        {
          id: "good-action",
          kind: "action",
          actionId: "clean",
          day: 3,
          phase: "afternoon",
        },
        {
          id: "good-item",
          kind: "item",
          mode: "buy",
          itemId: "soap",
          day: 2,
          phase: "morning",
        },
        {
          id: "bad-entry",
          kind: "action",
          actionId: "missing",
          day: 2,
          phase: "night",
        },
      ],
    });

    const parsedState = parseStoredPetState(rawValue, "Fallback");

    expect(parsedState.petName).toBe("Orbit");
    expect(parsedState.day).toBe(3);
    expect(parsedState.phase).toBe("evening");
    expect(parsedState.journal).toHaveLength(2);
    expect(parsedState.inventory.soap).toBe(1);
    expect(parsedState.lastAction).toBe("clean");
    expect(parsedState.lastEvent).toBe("bonus-coins");
  });

  it("exposes stage, allowance, condition, score, naming, item guards, and totals", () => {
    const state = createRunningState({
      growth: 95,
      satiety: 22,
      energy: 44,
      mood: 61,
      cleanliness: 57,
      coins: 8,
      bond: 28,
      day: 4,
      inventory: {
        snack: 1,
        soap: 2,
        tonic: 0,
      },
    });

    expect(getPetStage(0)).toBe(1);
    expect(getPetStage(45)).toBe(2);
    expect(getPetStage(95)).toBe(3);
    expect(getDailyAllowance(95)).toBeGreaterThan(getDailyAllowance(0));
    expect(getPetCondition(state)).toBe("warning");
    expect(calculatePetScore(state)).toBeGreaterThan(0);
    expect(sanitizePetName("   ", "Fallback")).toBe("Fallback");
    expect(sanitizePetName("  Long    Name   ", "Fallback")).toBe("Long Name");
    expect(canPerformPetAction(state, "feed")).toBe(true);
    expect(canBuyPetItem(state, "soap")).toBe(true);
    expect(canUsePetItem(state, "snack")).toBe(true);
    expect(canUsePetItem(state, "tonic")).toBe(false);
    expect(getInventoryTotal(state.inventory)).toBe(3);
  });
});
