export type Position = {
  x: number;
  y: number;
};

export type ClickMonsterStatus = "idle" | "running" | "over";

export type ClickMonsterState = {
  score: number;
  bestScore: number;
  timeLeft: number;
  hits: number;
  status: ClickMonsterStatus;
  position: Position;
};
