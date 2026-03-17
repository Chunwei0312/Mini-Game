import type {
  PetActionId,
  PetEventId,
  PetInventory,
  PetItemId,
  PetJournalEntry,
  PetPhaseId,
  PetRaisingState,
  PetRaisingStatus,
  PetStage,
} from "./types";

export type PetRaisingAction =
  | { type: "start" }
  | { type: "reset" }
  | { type: "perform-action"; actionId: PetActionId }
  | { type: "buy-item"; itemId: PetItemId }
  | { type: "use-item"; itemId: PetItemId }
  | { type: "rename-pet"; name: string };

type StatDelta = {
  satiety?: number;
  energy?: number;
  mood?: number;
  cleanliness?: number;
  bond?: number;
  growth?: number;
  coins?: number;
};

type ActionDefinition = StatDelta & {
  coinCost: number;
};

type ItemDefinition = StatDelta & {
  coinCost: number;
};

type ConditionState = Pick<PetRaisingState, "satiety" | "energy" | "mood" | "cleanliness" | "status">;

type JournalEntryInput =
  | Omit<Extract<PetJournalEntry, { kind: "action" }>, "id">
  | Omit<Extract<PetJournalEntry, { kind: "event" }>, "id">
  | Omit<Extract<PetJournalEntry, { kind: "item" }>, "id">;

export const PET_RAISING_STORAGE_KEY = "pocket-arcade.pet-raising.save";
export const JOURNAL_LIMIT = 6;
export const PET_NAME_MAX_LENGTH = 16;
export const DAY_PHASES: PetPhaseId[] = ["morning", "afternoon", "evening", "night"];
export const EVENT_DAY_INTERVAL = 2;
export const BASE_DAILY_ALLOWANCE = 12;
export const STAGE_TWO_GROWTH = 40;
export const STAGE_THREE_GROWTH = 90;
export const GRADUATION_GROWTH = 120;
export const GRADUATION_BOND = 44;

export const PET_ACTION_ORDER: PetActionId[] = ["feed", "play", "clean", "rest", "train"];
export const PET_ITEM_ORDER: PetItemId[] = ["snack", "soap", "tonic"];
export const PET_EVENT_ORDER: PetEventId[] = ["bonus-coins", "cozy-nap", "growth-spurt", "muddy-floor"];

const PASSIVE_DECAY: Required<Pick<PetRaisingState, "satiety" | "energy" | "mood" | "cleanliness">> = {
  satiety: -8,
  energy: -6,
  mood: -5,
  cleanliness: -7,
};

export const PET_ACTIONS: Record<PetActionId, ActionDefinition> = {
  feed: {
    coinCost: 6,
    satiety: 26,
    energy: -4,
    mood: 2,
    cleanliness: -4,
    bond: 2,
    growth: 4,
  },
  play: {
    coinCost: 0,
    satiety: -6,
    energy: -10,
    mood: 20,
    cleanliness: -4,
    bond: 5,
    growth: 8,
  },
  clean: {
    coinCost: 4,
    energy: -4,
    mood: -2,
    cleanliness: 28,
    bond: 2,
    growth: 4,
  },
  rest: {
    coinCost: 0,
    satiety: -4,
    energy: 24,
    mood: 4,
    bond: 1,
    growth: 4,
  },
  train: {
    coinCost: 0,
    satiety: -10,
    energy: -12,
    mood: -6,
    cleanliness: -5,
    bond: 3,
    growth: 18,
  },
};

export const PET_ITEMS: Record<PetItemId, ItemDefinition> = {
  snack: {
    coinCost: 8,
    satiety: 20,
    mood: 4,
  },
  soap: {
    coinCost: 7,
    cleanliness: 24,
    mood: 2,
  },
  tonic: {
    coinCost: 9,
    energy: 18,
    bond: 2,
  },
};

const PET_EVENTS: Record<PetEventId, StatDelta> = {
  "bonus-coins": {
    coins: 14,
    mood: 4,
  },
  "cozy-nap": {
    energy: 14,
    mood: 6,
  },
  "growth-spurt": {
    growth: 10,
    bond: 2,
  },
  "muddy-floor": {
    cleanliness: -14,
    mood: -4,
  },
};

function clampStat(value: number) {
  return Math.max(0, Math.min(100, value));
}

function createEmptyInventory(): PetInventory {
  return {
    snack: 0,
    soap: 0,
    tonic: 0,
  };
}

function applyDelta(state: PetRaisingState, delta: StatDelta): PetRaisingState {
  return {
    ...state,
    satiety: clampStat(state.satiety + (delta.satiety ?? 0)),
    energy: clampStat(state.energy + (delta.energy ?? 0)),
    mood: clampStat(state.mood + (delta.mood ?? 0)),
    cleanliness: clampStat(state.cleanliness + (delta.cleanliness ?? 0)),
    bond: clampStat(state.bond + (delta.bond ?? 0)),
    growth: Math.max(0, state.growth + (delta.growth ?? 0)),
    coins: Math.max(0, state.coins + (delta.coins ?? 0)),
  };
}

function appendJournalEntries(state: PetRaisingState, entries: JournalEntryInput[]) {
  let journalCursor = state.journalCursor;
  const nextEntries = entries.map((entry) => {
    journalCursor += 1;

    return {
      ...entry,
      id: `journal-${journalCursor}`,
    };
  });

  return {
    ...state,
    journalCursor,
    journal: [...nextEntries, ...state.journal].slice(0, JOURNAL_LIMIT),
  };
}

function getNextPhase(phase: PetPhaseId) {
  const currentIndex = DAY_PHASES.indexOf(phase);
  const nextIndex = (currentIndex + 1) % DAY_PHASES.length;

  return {
    phase: DAY_PHASES[nextIndex],
    startedNewDay: nextIndex === 0,
  };
}

function readNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function readStatus(value: unknown): PetRaisingStatus {
  return value === "running" || value === "graduated" || value === "over" || value === "idle"
    ? value
    : "idle";
}

function readPhase(value: unknown): PetPhaseId {
  return value === "morning" || value === "afternoon" || value === "evening" || value === "night"
    ? value
    : "morning";
}

function readActionId(value: unknown): PetActionId | null {
  return value === "feed" || value === "play" || value === "clean" || value === "rest" || value === "train"
    ? value
    : null;
}

function readItemId(value: unknown): PetItemId | null {
  return value === "snack" || value === "soap" || value === "tonic" ? value : null;
}

function readEventId(value: unknown): PetEventId | null {
  return value === "bonus-coins" ||
    value === "cozy-nap" ||
    value === "growth-spurt" ||
    value === "muddy-floor"
    ? value
    : null;
}

function normalizeInventory(value: unknown): PetInventory {
  if (!value || typeof value !== "object") {
    return createEmptyInventory();
  }

  const inventory = value as Record<string, unknown>;

  return {
    snack: Math.max(0, readNumber(inventory.snack)),
    soap: Math.max(0, readNumber(inventory.soap)),
    tonic: Math.max(0, readNumber(inventory.tonic)),
  };
}

function normalizeJournalEntry(value: unknown): PetJournalEntry | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const entry = value as Record<string, unknown>;
  const day = Math.max(1, readNumber(entry.day));
  const phase = readPhase(entry.phase);

  if (entry.kind === "action") {
    const actionId = readActionId(entry.actionId);

    if (!actionId || typeof entry.id !== "string") {
      return null;
    }

    return {
      id: entry.id,
      kind: "action",
      actionId,
      day,
      phase,
    };
  }

  if (entry.kind === "event") {
    const eventId = readEventId(entry.eventId);

    if (!eventId || typeof entry.id !== "string") {
      return null;
    }

    return {
      id: entry.id,
      kind: "event",
      eventId,
      day,
      phase,
    };
  }

  if (entry.kind === "item") {
    const itemId = readItemId(entry.itemId);
    const mode = entry.mode === "buy" || entry.mode === "use" ? entry.mode : null;

    if (!itemId || !mode || typeof entry.id !== "string") {
      return null;
    }

    return {
      id: entry.id,
      kind: "item",
      itemId,
      mode,
      day,
      phase,
    };
  }

  return null;
}

function finalizeStatus(state: PetRaisingState): PetRaisingState {
  const lowestVital = Math.min(state.satiety, state.energy, state.mood, state.cleanliness);

  if (lowestVital <= 0) {
    return {
      ...state,
      status: "over",
    };
  }

  if (state.growth >= GRADUATION_GROWTH && state.bond >= GRADUATION_BOND) {
    return {
      ...state,
      status: "graduated",
    };
  }

  return state;
}

function updateInventory(state: PetRaisingState, itemId: PetItemId, delta: number): PetRaisingState {
  return {
    ...state,
    inventory: {
      ...state.inventory,
      [itemId]: Math.max(0, state.inventory[itemId] + delta),
    },
  };
}

export function sanitizePetName(name: string, fallbackName: string) {
  const collapsed = name.replace(/\s+/g, " ").trim();
  const nextName = collapsed.slice(0, PET_NAME_MAX_LENGTH);

  return nextName || fallbackName;
}

export function randomPetEvent() {
  return PET_EVENT_ORDER[Math.floor(Math.random() * PET_EVENT_ORDER.length)];
}

export function createFreshPetState(status: PetRaisingStatus = "idle", petName = "Nova Pal"): PetRaisingState {
  return {
    status,
    petName,
    day: 1,
    phase: "morning",
    turnsTaken: 0,
    journalCursor: 0,
    growth: 0,
    satiety: 72,
    energy: 68,
    mood: 70,
    cleanliness: 76,
    bond: 12,
    coins: 24,
    inventory: createEmptyInventory(),
    lastAction: null,
    lastEvent: null,
    journal: [],
  };
}

export function parseStoredPetState(rawValue: string | null, defaultPetName = "Nova Pal") {
  if (!rawValue) {
    return createFreshPetState("idle", defaultPetName);
  }

  try {
    const parsed = JSON.parse(rawValue) as Record<string, unknown>;
    const journal = Array.isArray(parsed.journal)
      ? parsed.journal
          .map((entry) => normalizeJournalEntry(entry))
          .filter((entry): entry is PetJournalEntry => entry !== null)
          .slice(0, JOURNAL_LIMIT)
      : [];

    return finalizeStatus({
      status: readStatus(parsed.status),
      petName: sanitizePetName(
        typeof parsed.petName === "string" ? parsed.petName : "",
        defaultPetName,
      ),
      day: Math.max(1, readNumber(parsed.day) || 1),
      phase: readPhase(parsed.phase),
      turnsTaken: Math.max(0, readNumber(parsed.turnsTaken)),
      journalCursor: Math.max(journal.length, readNumber(parsed.journalCursor)),
      growth: Math.max(0, readNumber(parsed.growth)),
      satiety: clampStat(readNumber(parsed.satiety)),
      energy: clampStat(readNumber(parsed.energy)),
      mood: clampStat(readNumber(parsed.mood)),
      cleanliness: clampStat(readNumber(parsed.cleanliness)),
      bond: clampStat(readNumber(parsed.bond)),
      coins: Math.max(0, readNumber(parsed.coins)),
      inventory: normalizeInventory(parsed.inventory),
      lastAction: readActionId(parsed.lastAction),
      lastEvent: readEventId(parsed.lastEvent),
      journal,
    });
  } catch {
    return createFreshPetState("idle", defaultPetName);
  }
}

export function getPetStage(growth: number): PetStage {
  if (growth >= STAGE_THREE_GROWTH) {
    return 3;
  }

  if (growth >= STAGE_TWO_GROWTH) {
    return 2;
  }

  return 1;
}

export function getDailyAllowance(growth: number) {
  return BASE_DAILY_ALLOWANCE + getPetStage(growth) * 2;
}

export function getInventoryTotal(inventory: PetInventory) {
  return inventory.snack + inventory.soap + inventory.tonic;
}

export function canPerformPetAction(state: PetRaisingState, actionId: PetActionId) {
  return state.status === "running" && state.coins >= PET_ACTIONS[actionId].coinCost;
}

export function canBuyPetItem(state: PetRaisingState, itemId: PetItemId) {
  return state.status === "running" && state.coins >= PET_ITEMS[itemId].coinCost;
}

export function canUsePetItem(state: PetRaisingState, itemId: PetItemId) {
  return state.status === "running" && state.inventory[itemId] > 0;
}

export function getPetCondition(state: ConditionState) {
  if (state.status === "graduated") {
    return "graduated";
  }

  if (state.status === "over") {
    return "over";
  }

  const lowestVital = Math.min(state.satiety, state.energy, state.mood, state.cleanliness);

  if (lowestVital <= 15) {
    return "danger";
  }

  if (lowestVital <= 30) {
    return "warning";
  }

  return "steady";
}

export function calculatePetScore(state: PetRaisingState) {
  const vitalityAverage = Math.round((state.satiety + state.energy + state.mood + state.cleanliness) / 4);

  return state.growth * 4 + state.bond * 3 + state.day * 12 + vitalityAverage;
}

export function petRaisingReducer(
  state: PetRaisingState,
  action: PetRaisingAction,
  nextEvent: PetEventId = "bonus-coins",
): PetRaisingState {
  switch (action.type) {
    case "start":
      return state.status === "idle" ? createFreshPetState("running", state.petName) : state;

    case "reset":
      return createFreshPetState("idle", state.petName);

    case "rename-pet": {
      const nextName = sanitizePetName(action.name, state.petName);

      return nextName === state.petName
        ? state
        : {
            ...state,
            petName: nextName,
          };
    }

    case "buy-item": {
      if (!canBuyPetItem(state, action.itemId)) {
        return state;
      }

      const nextState = appendJournalEntries(
        updateInventory(
          {
            ...state,
            coins: state.coins - PET_ITEMS[action.itemId].coinCost,
          },
          action.itemId,
          1,
        ),
        [
          {
            kind: "item",
            mode: "buy",
            itemId: action.itemId,
            day: state.day,
            phase: state.phase,
          },
        ],
      );

      return finalizeStatus(nextState);
    }

    case "use-item": {
      if (!canUsePetItem(state, action.itemId)) {
        return state;
      }

      const nextState = appendJournalEntries(
        applyDelta(updateInventory(state, action.itemId, -1), PET_ITEMS[action.itemId]),
        [
          {
            kind: "item",
            mode: "use",
            itemId: action.itemId,
            day: state.day,
            phase: state.phase,
          },
        ],
      );

      return finalizeStatus(nextState);
    }

    case "perform-action": {
      if (!canPerformPetAction(state, action.actionId)) {
        return state;
      }

      const actionDefinition = PET_ACTIONS[action.actionId];
      const actionMoment = {
        day: state.day,
        phase: state.phase,
      };
      let nextState = applyDelta(state, {
        ...actionDefinition,
        coins: -actionDefinition.coinCost,
      });

      nextState = applyDelta(nextState, PASSIVE_DECAY);

      const nextClock = getNextPhase(state.phase);
      nextState = {
        ...nextState,
        day: nextClock.startedNewDay ? nextState.day + 1 : nextState.day,
        phase: nextClock.phase,
        turnsTaken: nextState.turnsTaken + 1,
        lastAction: action.actionId,
        lastEvent: null,
      };

      const journalEntries: JournalEntryInput[] = [
        {
          kind: "action",
          actionId: action.actionId,
          day: actionMoment.day,
          phase: actionMoment.phase,
        },
      ];

      if (nextClock.startedNewDay) {
        nextState = applyDelta(nextState, {
          coins: getDailyAllowance(nextState.growth),
        });
      }

      if (nextClock.startedNewDay && nextState.day % EVENT_DAY_INTERVAL === 0) {
        nextState = applyDelta(nextState, PET_EVENTS[nextEvent]);
        nextState = {
          ...nextState,
          lastEvent: nextEvent,
        };
        journalEntries.unshift({
          kind: "event",
          eventId: nextEvent,
          day: nextState.day,
          phase: nextState.phase,
        });
      }

      nextState = appendJournalEntries(nextState, journalEntries);

      return finalizeStatus(nextState);
    }

    default:
      return state;
  }
}
