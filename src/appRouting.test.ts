import { describe, expect, it } from "vitest";
import { createHashPath, parseHashRoute } from "./appRouting";

describe("app routing", () => {
  it("parses the home route from empty hashes", () => {
    expect(parseHashRoute("")).toEqual({ kind: "home" });
    expect(parseHashRoute("#/")).toEqual({ kind: "home" });
  });

  it("parses known game routes", () => {
    expect(parseHashRoute("#/tetris")).toEqual({ kind: "game", gameId: "tetris" });
    expect(parseHashRoute("#/click-monster")).toEqual({
      kind: "game",
      gameId: "click-monster",
    });
  });

  it("marks unknown routes as not found", () => {
    expect(parseHashRoute("#/missing")).toEqual({ kind: "not-found" });
  });

  it("creates consistent hash paths", () => {
    expect(createHashPath(null)).toBe("#/");
    expect(createHashPath("tetris")).toBe("#/tetris");
  });
});
