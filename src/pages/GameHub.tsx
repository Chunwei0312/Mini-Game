import type { KeyboardEvent } from "react";
import { useMemo } from "react";
import { useArcadeSystem } from "../arcadeSystem";
import LanguageToggle from "../components/LanguageToggle";
import Panel from "../components/Panel";
import StatTile from "../components/StatTile";
import { games, type GameId } from "../games";
import { useLocale } from "../i18n";

type Props = {
  onSelect: (gameId: GameId) => void;
};

export default function GameHub({ onSelect }: Props) {
  const { copy, locale } = useLocale();
  const { state: arcadeState, resetSystem } = useArcadeSystem();
  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale === "zh-TW" ? "zh-TW" : "en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    [locale],
  );
  const lastPlayedName = arcadeState.lastPlayedGameId
    ? copy.games[arcadeState.lastPlayedGameId].name
    : copy.hubSystem.noLastPlayed;
  const tetrisRecord = arcadeState.records.tetris;
  const clickMonsterRecord = arcadeState.records["click-monster"];
  const tetrisRecordSummary =
    tetrisRecord.completedRuns > 0
      ? copy.hubSystem.tetrisRecord(tetrisRecord.bestScore, tetrisRecord.bestLines, tetrisRecord.bestLevel)
      : copy.hubSystem.noLastPlayed;
  const clickMonsterRecordSummary =
    clickMonsterRecord.completedRuns > 0
      ? copy.hubSystem.clickMonsterRecord(clickMonsterRecord.bestScore, clickMonsterRecord.bestHits)
      : copy.hubSystem.noLastPlayed;
  const handleResetSystem = () => {
    if (arcadeState.totalRuns === 0) {
      return;
    }

    if (window.confirm(copy.hubSystem.resetConfirm)) {
      resetSystem();
    }
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLDivElement>, gameId: GameId) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(gameId);
    }
  };

  return (
    <div className="app-shell" lang={locale}>
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <Panel className="hero-panel overflow-hidden p-7 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_320px] lg:items-end">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p className="eyebrow mb-0">{copy.hub.eyebrow}</p>
                <LanguageToggle />
              </div>
              <h1 className="display-title text-5xl sm:text-6xl lg:text-7xl">
                {copy.hub.titleFirstLine}
                <br />
                {copy.hub.titleSecondLine}
              </h1>
              <p className="mt-5 max-w-2xl text-base text-slate-600 sm:text-lg">
                {copy.hub.description}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div className="stat-chip rounded-[24px] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  {copy.hub.stats.games}
                </p>
                <p className="mt-2 text-3xl font-semibold text-slate-900">{games.length}</p>
              </div>
              <div className="stat-chip rounded-[24px] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  {copy.hub.stats.controls}
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{copy.hub.statValues.controls}</p>
              </div>
              <div className="stat-chip rounded-[24px] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  {copy.hub.stats.stack}
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {copy.hub.statValues.stack}
                </p>
              </div>
            </div>
          </div>
        </Panel>

        <div className="grid gap-6 lg:grid-cols-2">
          {games.map((game) => {
            const gameCopy = copy.games[game.id];

            return (
              <Panel
                key={game.id}
                as="div"
                className="arcade-card h-full cursor-pointer p-6 transition duration-200 hover:-translate-y-1 hover:shadow-[0_36px_90px_rgba(8,51,102,0.32)] sm:p-7"
              >
                <div
                  aria-label={`${copy.hub.openGame}: ${gameCopy.name}`}
                  className="rounded-[22px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-900/30"
                  onClick={() => onSelect(game.id)}
                  onKeyDown={(event) => handleCardKeyDown(event, game.id)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow mb-3">{gameCopy.eyebrow}</p>
                      <h2 className="text-3xl font-semibold text-slate-900">{gameCopy.name}</h2>
                    </div>
                    <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white">
                      {gameCopy.rhythm}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">{gameCopy.summary}</p>
                  <p className="mt-4 text-sm leading-6 text-slate-500">{gameCopy.details}</p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/70 px-3 py-1 text-sm font-medium text-slate-700">
                      {gameCopy.controls}
                    </span>
                    <span className="rounded-full bg-white/70 px-3 py-1 text-sm font-medium text-slate-700">
                      {copy.hub.singleScreen}
                    </span>
                  </div>

                  <div className="mt-8 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-500">{copy.hub.openGame}</span>
                    <span className="arcade-button px-4 py-2 text-sm">{copy.hub.playNow}</span>
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>

        <Panel className="p-6 sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow">{copy.hubSystem.eyebrow}</p>
              <h2 className="mt-2 text-3xl font-semibold text-slate-900">{copy.hubSystem.title}</h2>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                {copy.hubSystem.description}
              </p>
              <button
                className="arcade-button arcade-button--secondary mt-6"
                disabled={arcadeState.totalRuns === 0}
                onClick={handleResetSystem}
                type="button"
              >
                {copy.hubSystem.reset}
              </button>
            </div>
            <div aria-hidden="true" className="hidden lg:block">
              <div className="tech-core" />
            </div>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <StatTile label={copy.hubSystem.totalRuns} value={arcadeState.totalRuns} />
            <StatTile label={copy.hubSystem.lastPlayed} value={lastPlayedName} />
            <StatTile label={copy.hubSystem.recentRuns} value={arcadeState.recentResults.length} />
          </div>
        </Panel>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Panel className="p-6 sm:p-7">
            <p className="eyebrow">{copy.hubSystem.bestRecords}</p>
            <div className="mt-4 grid gap-3">
              <div className="control-row rounded-[20px] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{copy.games.tetris.name}</p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{tetrisRecordSummary}</p>
                  </div>
                  <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
                    {copy.hubSystem.completedRuns}: {tetrisRecord.completedRuns}
                  </span>
                </div>
              </div>

              <div className="control-row rounded-[20px] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {copy.games["click-monster"].name}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{clickMonsterRecordSummary}</p>
                  </div>
                  <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700">
                    {copy.hubSystem.completedRuns}: {clickMonsterRecord.completedRuns}
                  </span>
                </div>
              </div>
            </div>
          </Panel>

          <Panel className="p-6 sm:p-7">
            <p className="eyebrow">{copy.hubSystem.recentTitle}</p>
            <div className="mt-4 grid gap-3">
              {arcadeState.recentResults.length === 0 ? (
                <div className="control-row rounded-[20px] p-4 text-sm leading-6 text-slate-600">
                  {copy.hubSystem.emptyRecent}
                </div>
              ) : (
                arcadeState.recentResults.map((result) => (
                  <div key={result.id} className="control-row rounded-[20px] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {copy.games[result.gameId].name}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {result.gameId === "tetris"
                            ? copy.hubSystem.tetrisResult(result.score, result.lines, result.level)
                            : copy.hubSystem.clickMonsterResult(result.score, result.hits)}
                        </p>
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                        {dateFormatter.format(new Date(result.finishedAt))}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
