import { useEffect, useRef } from "react";
import { useArcadeSystem } from "../../arcadeSystem";
import GameLayout from "../../components/GameLayout";
import Panel from "../../components/Panel";
import StatTile from "../../components/StatTile";
import { useLocale } from "../../i18n";
import type { GameScreenProps } from "../types";
import BoardView from "./BoardView";
import { PIECE_STYLES, type PieceBlueprint } from "./types";
import { useTetris } from "./useTetris";

function Keycap({ label }: { label: string }) {
  const isWide = label.length > 2;

  return (
    <kbd
      className={`control-key ${isWide ? "control-key--wide" : ""}`}
    >
      {label}
    </kbd>
  );
}

function NextPreview({ piece }: { piece: PieceBlueprint }) {
  return (
    <div className="mt-4 inline-flex rounded-[24px] border border-white/70 bg-white/72 p-4">
      <div className="space-y-[6px]">
        {piece.shape.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-[6px]">
            {row.map((cell, columnIndex) => (
              <div
                key={`${rowIndex}-${columnIndex}`}
                className="h-5 w-5 rounded-[6px] border"
                style={{
                  background: cell ? PIECE_STYLES[piece.key].fill : PIECE_STYLES[piece.key].preview,
                  borderColor: cell ? "rgba(255,255,255,0.24)" : "rgba(22,36,59,0.06)",
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TetrisGame({ onBack }: GameScreenProps) {
  const { copy, locale } = useLocale();
  const { recordGameResult, recordGameStart } = useArcadeSystem();
  const {
    state,
    ghost,
    dropDelay,
    startGame,
    resetGame,
    togglePause,
  } = useTetris();
  const tetrisCopy = copy.tetris;
  const alternativeLabel = locale === "zh-TW" ? "或" : "or";
  const previousStatusRef = useRef(state.status);

  const statusLabel = {
    idle: tetrisCopy.statuses.idle,
    running: tetrisCopy.statuses.running,
    paused: tetrisCopy.statuses.paused,
    over: tetrisCopy.statuses.over,
  }[state.status];

  useEffect(() => {
    if (previousStatusRef.current !== "over" && state.status === "over") {
      recordGameResult({
        gameId: "tetris",
        score: state.score,
        lines: state.lines,
        level: state.level,
      });
    }

    previousStatusRef.current = state.status;
  }, [recordGameResult, state.level, state.lines, state.score, state.status]);

  const handleStart = () => {
    recordGameStart("tetris");
    startGame();
  };

  return (
    <GameLayout
      description={tetrisCopy.description}
      eyebrow={copy.games.tetris.eyebrow}
      onBack={onBack}
      sidebar={
        <>
          <Panel>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">{tetrisCopy.statusLabel}</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">{statusLabel}</h2>
              </div>
              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white">
                {tetrisCopy.stats.levelShort}
                {state.level}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <StatTile label={tetrisCopy.stats.score} value={state.score.toLocaleString()} />
              <StatTile label={tetrisCopy.stats.lines} value={state.lines} />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <StatTile label={tetrisCopy.stats.drop} value={`${dropDelay} ms`} />
              <StatTile
                label={tetrisCopy.stats.clear}
                value={state.lastClear === 0 ? "-" : state.lastClear}
              />
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                className="arcade-button"
                disabled={state.status !== "idle"}
                onClick={handleStart}
                type="button"
              >
                {tetrisCopy.buttons.start}
              </button>
              <button
                className="arcade-button arcade-button--secondary"
                disabled={state.status === "idle"}
                onClick={resetGame}
                type="button"
              >
                {tetrisCopy.buttons.reset}
              </button>
              <button
                className="arcade-button arcade-button--secondary"
                disabled={state.status === "idle" || state.status === "over"}
                onClick={togglePause}
                type="button"
              >
                {state.status === "paused" ? tetrisCopy.buttons.resume : tetrisCopy.buttons.pause}
              </button>
            </div>
          </Panel>

          <Panel>
            <p className="eyebrow">{tetrisCopy.nextBlock}</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {tetrisCopy.pieceNames[state.next.key]}
            </h2>
            <NextPreview piece={state.next} />
          </Panel>

          <Panel>
            <p className="eyebrow">{tetrisCopy.controlsTitle}</p>
            <p className="mt-2 text-sm leading-6 text-slate-500">{tetrisCopy.controlsHint}</p>
            <div className="mt-4 grid gap-3">
              {tetrisCopy.controlsList.map((item) => (
                <div
                  key={`${item.keys.join("-")}-${item.action}`}
                  className="control-row rounded-[20px] p-3"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.keys.map((key, index) => (
                        <div key={key} className="flex items-center gap-2">
                          {index > 0 ? (
                            <span className="control-separator" aria-hidden="true">
                              {alternativeLabel}
                            </span>
                          ) : null}
                          <Keycap label={key} />
                        </div>
                      ))}
                    </div>
                    <p className="text-sm font-semibold leading-6 text-slate-800 sm:text-right">
                      {item.action}
                    </p>
                  </div>
                  {item.detail ? (
                    <p className="mt-2 text-xs leading-5 text-slate-500">{item.detail}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </Panel>
        </>
      }
      title={tetrisCopy.title}
    >
      <div className="grid gap-6">
        <Panel className="flex flex-col items-center p-4 sm:p-6">
          <div className="mb-4 flex w-full max-w-[420px] items-center justify-between gap-4 text-sm text-slate-500">
            <span>{tetrisCopy.boardTopHint}</span>
            <span>{state.status === "running" ? tetrisCopy.statuses.live : statusLabel}</span>
          </div>

          <BoardView
            active={state.active}
            board={state.board}
            ghost={ghost}
            showActive={state.status !== "over"}
          />

          <div
            aria-live="polite"
            className="mt-4 rounded-full bg-white/70 px-4 py-2 text-sm font-medium text-slate-600"
          >
            {state.status === "over"
              ? tetrisCopy.boardMessages.over
              : state.status === "idle"
                ? tetrisCopy.boardMessages.idle
              : state.status === "paused"
                ? tetrisCopy.boardMessages.paused
                : tetrisCopy.boardMessages.running}
          </div>
        </Panel>
      </div>
    </GameLayout>
  );
}
