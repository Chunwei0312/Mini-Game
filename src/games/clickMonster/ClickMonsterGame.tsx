import { useEffect, useRef } from "react";
import { useArcadeSystem } from "../../arcadeSystem";
import GameLayout from "../../components/GameLayout";
import Panel from "../../components/Panel";
import StatTile from "../../components/StatTile";
import { useLocale } from "../../i18n";
import type { GameScreenProps } from "../types";
import { useClickMonster } from "./useClickMonster";

export default function ClickMonsterGame({ onBack }: GameScreenProps) {
  const { copy } = useLocale();
  const { recordGameResult, recordGameStart } = useArcadeSystem();
  const { state, roundSeconds, moveIntervalMs, startGame, resetGame, hitMonster } = useClickMonster();
  const clickCopy = copy.clickMonster;
  const previousStatusRef = useRef(state.status);
  const statusLabel = {
    idle: clickCopy.statuses.idle,
    running: clickCopy.statuses.running,
    over: clickCopy.statuses.over,
  }[state.status];
  const pace =
    state.score === 0
      ? 0
      : Math.round((state.score / Math.max(1, roundSeconds - state.timeLeft)) * roundSeconds);

  useEffect(() => {
    if (previousStatusRef.current !== "over" && state.status === "over") {
      recordGameResult({
        gameId: "click-monster",
        score: state.score,
        hits: state.hits,
      });
    }

    previousStatusRef.current = state.status;
  }, [recordGameResult, state.hits, state.score, state.status]);

  const handleStart = () => {
    recordGameStart("click-monster");
    startGame();
  };

  return (
    <GameLayout
      description={clickCopy.description}
      eyebrow={copy.games["click-monster"].eyebrow}
      onBack={onBack}
      sidebar={
        <>
          <Panel>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">{clickCopy.statusLabel}</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">{statusLabel}</h2>
              </div>
              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white">
                {clickCopy.timeLeftValue(state.timeLeft)}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <StatTile label={clickCopy.stats.score} value={state.score} />
              <StatTile label={clickCopy.stats.best} value={state.bestScore} />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <StatTile label={clickCopy.stats.hits} value={state.hits} />
              <StatTile
                label={clickCopy.stats.pace}
                value={pace === 0 ? "-" : clickCopy.pacePerRound(pace)}
              />
            </div>

            <div className="mt-5">
              <button
                className="arcade-button"
                disabled={state.status !== "idle"}
                onClick={handleStart}
                type="button"
              >
                {clickCopy.buttons.start}
              </button>
            </div>

            <div className="mt-3">
              <button
                className="arcade-button arcade-button--secondary"
                disabled={state.status === "idle"}
                onClick={resetGame}
                type="button"
              >
                {clickCopy.buttons.reset}
              </button>
            </div>
          </Panel>

          <Panel>
            <p className="eyebrow">{clickCopy.arenaRulesTitle}</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>{clickCopy.arenaRules.roundLength(roundSeconds)}</li>
              <li>{clickCopy.arenaRules.moveInterval(moveIntervalMs)}</li>
              <li>{clickCopy.arenaRules.hitMove}</li>
              <li>{clickCopy.arenaRules.bestScore}</li>
            </ul>
          </Panel>
        </>
      }
      title={clickCopy.title}
    >
      <div className="grid gap-6">
        <Panel className="p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="eyebrow">{clickCopy.arenaTitle}</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900">{clickCopy.arenaHeading}</h2>
            </div>
            <div
              aria-live="polite"
              className="rounded-full bg-white/70 px-4 py-2 text-sm font-medium text-slate-600"
            >
              {state.status === "running"
                ? clickCopy.arenaMessages.running
                : state.status === "over"
                  ? clickCopy.arenaMessages.over
                  : clickCopy.arenaMessages.idle}
            </div>
          </div>

          <div className="relative mx-auto mt-6 aspect-square w-full max-w-[520px] overflow-hidden rounded-[32px] border border-white/70 bg-[radial-gradient(circle_at_25%_20%,_rgba(255,255,255,0.95)_0%,_rgba(241,244,248,0.92)_42%,_rgba(214,224,231,0.9)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(22,36,59,0.06)_1px,_transparent_1px),linear-gradient(90deg,rgba(22,36,59,0.06)_1px,_transparent_1px)] bg-[size:36px_36px] opacity-60" />
            <div className="absolute -left-8 top-8 h-24 w-24 rounded-full bg-[rgba(218,107,71,0.16)] blur-2xl" />
            <div className="absolute bottom-10 right-4 h-28 w-28 rounded-full bg-[rgba(47,109,115,0.14)] blur-2xl" />

            {state.status === "running" ? (
              <button
                className="monster-target absolute"
                onClick={hitMonster}
                style={{
                  left: `${state.position.x}%`,
                  top: `${state.position.y}%`,
                }}
                type="button"
              >
                <span>{clickCopy.buttons.hitTarget}</span>
              </button>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white/36 p-6 text-center backdrop-blur-[2px]">
                <div>
                  <p className="eyebrow">
                    {state.status === "over"
                      ? clickCopy.overlay.overEyebrow
                      : clickCopy.overlay.idleEyebrow}
                  </p>
                  <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                    {state.status === "over"
                      ? clickCopy.overlay.overTitle(state.score)
                      : clickCopy.overlay.idleTitle}
                  </h3>
                  <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
                    {state.status === "over"
                      ? clickCopy.overlay.overDescription
                      : clickCopy.overlay.idleDescription}
                  </p>
                </div>

                <button
                  className="arcade-button"
                  onClick={state.status === "over" ? resetGame : handleStart}
                  type="button"
                >
                  {state.status === "over" ? clickCopy.buttons.reset : clickCopy.buttons.startRound}
                </button>
              </div>
            )}
          </div>
        </Panel>
      </div>
    </GameLayout>
  );
}
