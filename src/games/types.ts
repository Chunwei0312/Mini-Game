import type { ComponentType } from "react";

export type GameId = "tetris" | "click-monster" | "pet-raising";

export type GameScreenProps = {
  onBack: () => void;
};

export type GameDefinition = {
  id: GameId;
  component: ComponentType<GameScreenProps>;
};
