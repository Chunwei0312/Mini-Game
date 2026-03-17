import { useEffect, useMemo, useRef, useState } from "react";
import { useArcadeSystem } from "../../arcadeSystem";
import GameLayout from "../../components/GameLayout";
import Panel from "../../components/Panel";
import StatTile from "../../components/StatTile";
import { useLocale } from "../../i18n";
import type { GameScreenProps } from "../types";
import {
  calculatePetScore,
  canBuyPetItem,
  canPerformPetAction,
  canUsePetItem,
  EVENT_DAY_INTERVAL,
  getDailyAllowance,
  getInventoryTotal,
  getPetCondition,
  getPetStage,
  GRADUATION_BOND,
  GRADUATION_GROWTH,
  PET_ACTION_ORDER,
  PET_ACTIONS,
  PET_ITEM_ORDER,
  PET_ITEMS,
  sanitizePetName,
} from "./petRaisingLogic";
import type { PetActionId, PetItemId } from "./types";
import { usePetRaising } from "./usePetRaising";

function VitalBar({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="control-row rounded-[22px] p-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        <span className="text-sm font-semibold text-slate-500">{value}</span>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/80">
        <div
          className="h-full rounded-full transition-[width] duration-300"
          style={{
            width: `${value}%`,
            background: tone,
          }}
        />
      </div>
    </div>
  );
}

function JournalCard({
  detail,
  meta,
  badge,
}: {
  detail: string;
  meta: string;
  badge: string;
}) {
  return (
    <div className="control-row rounded-[20px] p-4">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-semibold leading-6 text-slate-900">{detail}</p>
        <span className="rounded-full bg-slate-900 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white">
          {badge}
        </span>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-500">{meta}</p>
    </div>
  );
}

function ItemRow({
  buttonLabel,
  detail,
  disabled,
  meta,
  onClick,
  title,
}: {
  buttonLabel: string;
  detail: string;
  disabled: boolean;
  meta: string;
  onClick: () => void;
  title: string;
}) {
  return (
    <div className="control-row rounded-[22px] p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-slate-900">{title}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p>
        </div>
        <span className="rounded-full bg-white/72 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700">
          {meta}
        </span>
      </div>
      <button
        className="arcade-button arcade-button--secondary mt-4 w-full"
        disabled={disabled}
        onClick={onClick}
        type="button"
      >
        {buttonLabel}
      </button>
    </div>
  );
}

export default function PetRaisingGame({ onBack }: GameScreenProps) {
  const { copy } = useLocale();
  const petCopy = copy.petRaising;
  const { recordGameResult, recordGameStart } = useArcadeSystem();
  const { state, startGame, resetGame, performAction, buyItem, consumeItem, renamePet } = usePetRaising(
    petCopy.defaultPetName,
  );
  const [nameDraft, setNameDraft] = useState(state.petName);
  const previousStatusRef = useRef(state.status);
  const stage = getPetStage(state.growth);
  const stageName = petCopy.stageNames[stage];
  const normalizedDraft = useMemo(
    () => sanitizePetName(nameDraft, petCopy.defaultPetName),
    [nameDraft, petCopy.defaultPetName],
  );
  const canApplyName = normalizedDraft !== state.petName;
  const inventoryTotal = getInventoryTotal(state.inventory);
  const statusLabel = {
    idle: petCopy.statuses.idle,
    running: petCopy.statuses.running,
    graduated: petCopy.statuses.graduated,
    over: petCopy.statuses.over,
  }[state.status];
  const condition = getPetCondition(state);
  const journalEntries = state.journal.map((entry) => {
    if (entry.kind === "action") {
      return {
        id: entry.id,
        badge: petCopy.journal.actionBadge,
        detail: petCopy.journal.actions[entry.actionId],
        meta: petCopy.journal.meta(entry.day, petCopy.phases[entry.phase]),
      };
    }

    if (entry.kind === "event") {
      return {
        id: entry.id,
        badge: petCopy.journal.eventBadge,
        detail: petCopy.journal.events[entry.eventId],
        meta: petCopy.journal.meta(entry.day, petCopy.phases[entry.phase]),
      };
    }

    return {
      id: entry.id,
      badge: entry.mode === "buy" ? petCopy.journal.purchaseBadge : petCopy.journal.useBadge,
      detail:
        entry.mode === "buy"
          ? petCopy.journal.purchases[entry.itemId]
          : petCopy.journal.uses[entry.itemId],
      meta: petCopy.journal.meta(entry.day, petCopy.phases[entry.phase]),
    };
  });
  const actionButtons: {
    id: PetActionId;
    disabled: boolean;
    cost: number;
  }[] = PET_ACTION_ORDER.map((actionId) => ({
    id: actionId,
    disabled: !canPerformPetAction(state, actionId),
    cost: PET_ACTIONS[actionId].coinCost,
  }));
  const itemRows: {
    id: PetItemId;
    buyDisabled: boolean;
    useDisabled: boolean;
    count: number;
    cost: number;
  }[] = PET_ITEM_ORDER.map((itemId) => ({
    id: itemId,
    buyDisabled: !canBuyPetItem(state, itemId),
    useDisabled: !canUsePetItem(state, itemId),
    count: state.inventory[itemId],
    cost: PET_ITEMS[itemId].coinCost,
  }));

  useEffect(() => {
    if (previousStatusRef.current !== state.status && (state.status === "graduated" || state.status === "over")) {
      recordGameResult({
        gameId: "pet-raising",
        score: calculatePetScore(state),
        days: state.day,
        stage,
        bond: state.bond,
      });
    }

    previousStatusRef.current = state.status;
  }, [recordGameResult, stage, state]);

  const handleStart = () => {
    recordGameStart("pet-raising");
    startGame();
  };

  const handleRename = () => {
    if (!canApplyName) {
      return;
    }

    renamePet(normalizedDraft);
    setNameDraft(normalizedDraft);
  };

  const vitalityMessage =
    condition === "graduated"
      ? petCopy.messages.graduated
      : condition === "over"
        ? petCopy.messages.over
        : condition === "danger"
          ? petCopy.messages.danger
          : condition === "warning"
            ? petCopy.messages.warning
            : petCopy.messages.steady;

  const overlayEyebrow =
    state.status === "graduated"
      ? petCopy.overlay.graduatedEyebrow
      : state.status === "over"
        ? petCopy.overlay.overEyebrow
        : state.status === "running"
          ? petCopy.overlay.runningEyebrow
          : petCopy.overlay.idleEyebrow;
  const overlayTitle =
    state.status === "graduated"
      ? petCopy.overlay.graduatedTitle(state.petName)
      : state.status === "over"
        ? petCopy.overlay.overTitle(state.petName)
        : state.status === "running"
          ? `${state.petName} / ${stageName}`
          : petCopy.overlay.idleTitle;
  const overlayDescription =
    state.status === "graduated"
      ? petCopy.overlay.graduatedDescription(state.day)
      : state.status === "over"
        ? petCopy.overlay.overDescription
        : state.status === "running"
          ? petCopy.overlay.runningDescription
          : petCopy.overlay.idleDescription;

  return (
    <GameLayout
      description={petCopy.description}
      eyebrow={copy.games["pet-raising"].eyebrow}
      onBack={onBack}
      sidebar={
        <>
          <Panel>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">{petCopy.statusLabel}</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">{statusLabel}</h2>
              </div>
              <div className="rounded-[18px] bg-slate-900 px-4 py-2 text-right text-white">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white/72">
                  {petCopy.phaseLabel}
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {petCopy.stats.day} {state.day} / {petCopy.phases[state.phase]}
                </p>
              </div>
            </div>

            <label className="mt-5 block">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                {petCopy.naming.label}
              </span>
              <input
                className="mt-2 w-full rounded-[18px] border border-white/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.58)]"
                maxLength={petCopy.naming.maxLength}
                onChange={(event) => setNameDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleRename();
                  }
                }}
                placeholder={petCopy.naming.placeholder}
                value={nameDraft}
              />
            </label>

            <button
              className="arcade-button arcade-button--secondary mt-3 w-full"
              disabled={!canApplyName}
              onClick={handleRename}
              type="button"
            >
              {petCopy.naming.button}
            </button>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <StatTile label={petCopy.stats.stage} value={stageName} />
              <StatTile label={petCopy.stats.bond} value={state.bond} />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <StatTile label={petCopy.stats.coins} value={state.coins} />
              <StatTile label={petCopy.stats.growth} value={`${state.growth}/${GRADUATION_GROWTH}`} />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <StatTile label={petCopy.stats.inventory} value={inventoryTotal} />
              <StatTile label={petCopy.stats.score} value={calculatePetScore(state)} />
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                className="arcade-button"
                disabled={state.status !== "idle"}
                onClick={handleStart}
                type="button"
              >
                {petCopy.buttons.start}
              </button>
              <button
                className="arcade-button arcade-button--secondary"
                disabled={state.status === "idle"}
                onClick={resetGame}
                type="button"
              >
                {petCopy.buttons.reset}
              </button>
            </div>
          </Panel>

          <Panel>
            <p className="eyebrow">{petCopy.guideTitle}</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>{petCopy.guideItems.allowance(getDailyAllowance(state.growth))}</li>
              <li>{petCopy.guideItems.events(EVENT_DAY_INTERVAL)}</li>
              <li>{petCopy.guideItems.graduation(GRADUATION_GROWTH, GRADUATION_BOND)}</li>
              <li>{petCopy.guideItems.shop}</li>
              <li>{petCopy.guideItems.failure}</li>
            </ul>
          </Panel>
        </>
      }
      title={petCopy.title}
    >
      <div className="grid gap-6">
        <Panel className="overflow-hidden p-0">
          <div className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_top_left,_rgba(255,247,224,0.96)_0%,_rgba(255,235,209,0.88)_28%,_rgba(229,244,242,0.9)_68%,_rgba(196,230,240,0.84)_100%)] p-6 sm:p-8">
            <div className="absolute -left-8 top-8 h-24 w-24 rounded-full bg-[rgba(222,124,83,0.18)] blur-2xl" />
            <div className="absolute right-0 top-12 h-36 w-36 rounded-full bg-[rgba(39,160,183,0.16)] blur-3xl" />
            <div className="absolute bottom-4 left-1/2 h-28 w-56 -translate-x-1/2 rounded-full bg-[rgba(255,255,255,0.42)] blur-2xl" />

            <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center">
              <div className="mx-auto flex min-h-[260px] w-full items-center justify-center">
                <div className="relative flex h-[260px] w-[260px] items-center justify-center">
                  <div className="absolute h-[208px] w-[208px] rounded-full border border-white/70 bg-white/40 blur-[1px]" />
                  <div className="absolute h-[240px] w-[240px] rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.44)_0%,_rgba(255,255,255,0)_68%)]" />
                  <div className={`pet-avatar pet-avatar--stage-${stage}`}>
                    <div className="pet-avatar__face">
                      <span className="pet-avatar__eye pet-avatar__eye--left" />
                      <span className="pet-avatar__eye pet-avatar__eye--right" />
                      <span className="pet-avatar__mouth" />
                    </div>
                    <span className="pet-avatar__blush pet-avatar__blush--left" />
                    <span className="pet-avatar__blush pet-avatar__blush--right" />
                    {stage > 1 ? <span className="pet-avatar__spark pet-avatar__spark--left" /> : null}
                    {stage > 2 ? <span className="pet-avatar__spark pet-avatar__spark--right" /> : null}
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border border-white/70 bg-white/68 p-5 shadow-[0_24px_70px_rgba(68,95,130,0.12)]">
                <p className="eyebrow">{overlayEyebrow}</p>
                <h2 className="mt-3 text-3xl font-semibold text-slate-900">{overlayTitle}</h2>
                <p className="mt-4 text-sm leading-6 text-slate-600">{overlayDescription}</p>

                <div
                  aria-live="polite"
                  className="mt-5 rounded-[20px] bg-slate-900 px-4 py-3 text-sm font-medium leading-6 text-white"
                >
                  {vitalityMessage}
                </div>

                {state.status !== "running" ? (
                  <button
                    className="arcade-button mt-5"
                    onClick={state.status === "idle" ? handleStart : resetGame}
                    type="button"
                  >
                    {state.status === "idle" ? petCopy.buttons.startRun : petCopy.buttons.raiseAgain}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </Panel>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <Panel className="p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">{petCopy.petLabel}</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">{state.petName}</h2>
              </div>
              <span className="rounded-full bg-white/72 px-4 py-2 text-sm font-semibold text-slate-700">
                {stageName}
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <VitalBar
                label={petCopy.stats.satiety}
                tone="linear-gradient(90deg, #ffb56b, #ff7d54)"
                value={state.satiety}
              />
              <VitalBar
                label={petCopy.stats.energy}
                tone="linear-gradient(90deg, #4dc9f8, #1161ff)"
                value={state.energy}
              />
              <VitalBar
                label={petCopy.stats.mood}
                tone="linear-gradient(90deg, #f59ec8, #ec4899)"
                value={state.mood}
              />
              <VitalBar
                label={petCopy.stats.cleanliness}
                tone="linear-gradient(90deg, #7ce2c2, #14b8a6)"
                value={state.cleanliness}
              />
            </div>
          </Panel>

          <div className="grid gap-6">
            <Panel className="p-6 sm:p-7">
              <p className="eyebrow">{petCopy.actionsTitle}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {actionButtons.map((action) => (
                  <button
                    key={action.id}
                    className="control-row rounded-[22px] p-4 text-left transition duration-200 enabled:hover:-translate-y-0.5 enabled:hover:shadow-[0_18px_46px_rgba(55,94,140,0.18)] disabled:cursor-not-allowed disabled:opacity-55"
                    disabled={action.disabled}
                    onClick={() => performAction(action.id)}
                    type="button"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-base font-semibold text-slate-900">
                          {petCopy.actions[action.id].label}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {petCopy.actions[action.id].detail}
                        </p>
                      </div>
                      <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                        {petCopy.actions[action.id].cost(action.cost)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </Panel>

            <div className="grid gap-6 lg:grid-cols-2">
              <Panel className="p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="eyebrow">{petCopy.inventoryTitle}</p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-900">{petCopy.inventoryHeading}</h2>
                  </div>
                  <span className="rounded-full bg-white/72 px-4 py-2 text-sm font-semibold text-slate-700">
                    {petCopy.stats.inventory} {inventoryTotal}
                  </span>
                </div>

                <div className="mt-4 grid gap-3">
                  {itemRows.map((item) => (
                    <ItemRow
                      key={`inventory-${item.id}`}
                      buttonLabel={petCopy.items[item.id].use}
                      detail={petCopy.items[item.id].detail}
                      disabled={item.useDisabled}
                      meta={petCopy.items[item.id].stock(item.count)}
                      onClick={() => consumeItem(item.id)}
                      title={petCopy.items[item.id].label}
                    />
                  ))}
                </div>
              </Panel>

              <Panel className="p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="eyebrow">{petCopy.shopTitle}</p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-900">{petCopy.shopHeading}</h2>
                  </div>
                  <span className="rounded-full bg-white/72 px-4 py-2 text-sm font-semibold text-slate-700">
                    {petCopy.stats.coins} {state.coins}
                  </span>
                </div>

                <div className="mt-4 grid gap-3">
                  {itemRows.map((item) => (
                    <ItemRow
                      key={`shop-${item.id}`}
                      buttonLabel={petCopy.items[item.id].buy}
                      detail={petCopy.items[item.id].detail}
                      disabled={item.buyDisabled}
                      meta={petCopy.items[item.id].cost(item.cost)}
                      onClick={() => buyItem(item.id)}
                      title={petCopy.items[item.id].label}
                    />
                  ))}
                </div>
              </Panel>
            </div>
          </div>
        </div>

        <Panel className="p-6 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">{petCopy.journal.title}</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900">{petCopy.journal.heading}</h2>
            </div>
            <span className="rounded-full bg-white/72 px-4 py-2 text-sm font-semibold text-slate-700">
              {petCopy.stats.day} {state.day}
            </span>
          </div>

          <div className="mt-4 grid gap-3">
            {journalEntries.length === 0 ? (
              <div className="control-row rounded-[20px] p-4 text-sm leading-6 text-slate-600">
                {petCopy.journal.empty}
              </div>
            ) : (
              journalEntries.map((entry) => (
                <JournalCard
                  key={entry.id}
                  badge={entry.badge}
                  detail={entry.detail}
                  meta={entry.meta}
                />
              ))
            )}
          </div>
        </Panel>
      </div>
    </GameLayout>
  );
}
