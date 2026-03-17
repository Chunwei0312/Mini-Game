export type PetRaisingStatus = "idle" | "running" | "graduated" | "over";

export type PetActionId = "feed" | "play" | "clean" | "rest" | "train";

export type PetItemId = "snack" | "soap" | "tonic";

export type PetEventId = "bonus-coins" | "cozy-nap" | "growth-spurt" | "muddy-floor";

export type PetStage = 1 | 2 | 3;

export type PetPhaseId = "morning" | "afternoon" | "evening" | "night";

export type PetInventory = Record<PetItemId, number>;

export type PetJournalEntry =
  | {
      id: string;
      kind: "action";
      actionId: PetActionId;
      day: number;
      phase: PetPhaseId;
    }
  | {
      id: string;
      kind: "event";
      eventId: PetEventId;
      day: number;
      phase: PetPhaseId;
    }
  | {
      id: string;
      kind: "item";
      mode: "buy" | "use";
      itemId: PetItemId;
      day: number;
      phase: PetPhaseId;
    };

export type PetRaisingState = {
  status: PetRaisingStatus;
  petName: string;
  day: number;
  phase: PetPhaseId;
  turnsTaken: number;
  journalCursor: number;
  growth: number;
  satiety: number;
  energy: number;
  mood: number;
  cleanliness: number;
  bond: number;
  coins: number;
  inventory: PetInventory;
  lastAction: PetActionId | null;
  lastEvent: PetEventId | null;
  journal: PetJournalEntry[];
};
