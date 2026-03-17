/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { GameId } from "./games/types";
import type {
  PetActionId,
  PetEventId,
  PetItemId,
  PetPhaseId,
  PetStage,
} from "./games/petRaising/types";
import type { PieceKey } from "./games/tetris/types";

export type Locale = "en" | "zh-TW";

type GameCopy = {
  name: string;
  eyebrow: string;
  summary: string;
  details: string;
  rhythm: string;
  controls: string;
};

type ControlBindingCopy = {
  keys: string[];
  action: string;
  detail?: string;
};

type PetActionCopy = {
  label: string;
  detail: string;
  cost: (coins: number) => string;
};

type PetItemCopy = {
  label: string;
  detail: string;
  stock: (count: number) => string;
  cost: (coins: number) => string;
  buy: string;
  use: string;
};

type Dictionary = {
  appName: string;
  languageToggleLabel: string;
  languageNames: Record<Locale, string>;
  backToArcade: string;
  hub: {
    eyebrow: string;
    titleFirstLine: string;
    titleSecondLine: string;
    description: string;
    stats: {
      games: string;
      controls: string;
      stack: string;
    };
    statValues: {
      controls: string;
      stack: string;
    };
    singleScreen: string;
    openGame: string;
    playNow: string;
  };
  hubSystem: {
    eyebrow: string;
    title: string;
    description: string;
    totalRuns: string;
    lastPlayed: string;
    recentRuns: string;
    bestRecords: string;
    completedRuns: string;
    recentTitle: string;
    emptyRecent: string;
    noLastPlayed: string;
    reset: string;
    resetConfirm: string;
    tetrisRecord: (score: number, lines: number, level: number) => string;
    clickMonsterRecord: (score: number, hits: number) => string;
    petRaisingRecord: (days: number, stage: number, bond: number) => string;
    tetrisResult: (score: number, lines: number, level: number) => string;
    clickMonsterResult: (score: number, hits: number) => string;
    petRaisingResult: (days: number, stage: number, bond: number) => string;
  };
  games: Record<GameId, GameCopy>;
  notFound: {
    eyebrow: string;
    title: string;
    description: string;
    button: string;
  };
  tetris: {
    title: string;
    description: string;
    statusLabel: string;
    statuses: {
      idle: string;
      running: string;
      paused: string;
      over: string;
      live: string;
    };
    stats: {
      score: string;
      lines: string;
      drop: string;
      clear: string;
      levelShort: string;
    };
    buttons: {
      start: string;
      reset: string;
      resume: string;
      pause: string;
    };
    nextBlock: string;
    controlsTitle: string;
    controlsHint: string;
    controlsList: ControlBindingCopy[];
    boardTopHint: string;
    boardMessages: {
      idle: string;
      running: string;
      paused: string;
      over: string;
    };
    pieceNames: Record<PieceKey, string>;
  };
  clickMonster: {
    title: string;
    description: string;
    statusLabel: string;
    timeLeftValue: (seconds: number) => string;
    statuses: {
      idle: string;
      running: string;
      over: string;
    };
    stats: {
      score: string;
      best: string;
      hits: string;
      pace: string;
    };
    buttons: {
      start: string;
      reset: string;
      startRound: string;
      hitTarget: string;
    };
    arenaRulesTitle: string;
    arenaRules: {
      roundLength: (seconds: number) => string;
      moveInterval: (ms: number) => string;
      hitMove: string;
      bestScore: string;
    };
    arenaTitle: string;
    arenaHeading: string;
    arenaMessages: {
      idle: string;
      running: string;
      over: string;
    };
    overlay: {
      idleEyebrow: string;
      overEyebrow: string;
      idleTitle: string;
      overTitle: (score: number) => string;
      idleDescription: string;
      overDescription: string;
    };
    pacePerRound: (value: number) => string;
  };
  petRaising: {
    title: string;
    description: string;
    defaultPetName: string;
    petLabel: string;
    statusLabel: string;
    phaseLabel: string;
    naming: {
      label: string;
      placeholder: string;
      button: string;
      maxLength: number;
    };
    statuses: {
      idle: string;
      running: string;
      graduated: string;
      over: string;
    };
    phases: Record<PetPhaseId, string>;
    stageNames: Record<PetStage, string>;
    stats: {
      day: string;
      stage: string;
      bond: string;
      coins: string;
      growth: string;
      satiety: string;
      energy: string;
      mood: string;
      cleanliness: string;
      inventory: string;
      score: string;
    };
    buttons: {
      start: string;
      reset: string;
      startRun: string;
      raiseAgain: string;
    };
    guideTitle: string;
    guideItems: {
      allowance: (coins: number) => string;
      events: (days: number) => string;
      graduation: (growth: number, bond: number) => string;
      shop: string;
      failure: string;
    };
    actionsTitle: string;
    actions: Record<PetActionId, PetActionCopy>;
    inventoryTitle: string;
    inventoryHeading: string;
    shopTitle: string;
    shopHeading: string;
    items: Record<PetItemId, PetItemCopy>;
    journal: {
      title: string;
      heading: string;
      empty: string;
      meta: (day: number, phase: string) => string;
      actionBadge: string;
      eventBadge: string;
      purchaseBadge: string;
      useBadge: string;
      actions: Record<PetActionId, string>;
      events: Record<PetEventId, string>;
      purchases: Record<PetItemId, string>;
      uses: Record<PetItemId, string>;
    };
    overlay: {
      idleEyebrow: string;
      runningEyebrow: string;
      graduatedEyebrow: string;
      overEyebrow: string;
      idleTitle: string;
      graduatedTitle: (name: string) => string;
      overTitle: (name: string) => string;
      idleDescription: string;
      runningDescription: string;
      graduatedDescription: (days: number) => string;
      overDescription: string;
    };
    messages: {
      steady: string;
      warning: string;
      danger: string;
      graduated: string;
      over: string;
    };
  };
};

const STORAGE_KEY = "pocket-arcade.locale";

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    appName: "Pocket Arcade",
    languageToggleLabel: "Language",
    languageNames: {
      en: "EN",
      "zh-TW": "繁中",
    },
    backToArcade: "Back to arcade",
    hub: {
      eyebrow: "Pocket Arcade",
      titleFirstLine: "Small games,",
      titleSecondLine: "sharper edges.",
      description:
        "Rebuilt as a cleaner mini arcade: one app shell, one routing model, and a desktop-first interaction model.",
      stats: {
        games: "Games",
        controls: "Controls",
        stack: "Stack",
      },
      statValues: {
        controls: "Keyboard, mouse",
        stack: "React + TypeScript + Vite",
      },
      singleScreen: "Single screen",
      openGame: "Open game",
      playNow: "Play now",
    },
    hubSystem: {
      eyebrow: "Arcade system",
      title: "Persistent run records",
      description:
        "The arcade now tracks starts, best records, last played game, and a rolling session log in local storage.",
      totalRuns: "Total runs",
      lastPlayed: "Last played",
      recentRuns: "Recent runs",
      bestRecords: "Best records",
      completedRuns: "Completed",
      recentTitle: "Recent activity",
      emptyRecent: "No completed runs yet. Start a game to generate records.",
      noLastPlayed: "No game launched yet",
      reset: "Reset records",
      resetConfirm: "Clear all stored arcade records for this browser?",
      tetrisRecord: (score, lines, level) => `Best ${score} score, ${lines} lines, level ${level}.`,
      clickMonsterRecord: (score, hits) => `Best ${score} score with ${hits} hits.`,
      petRaisingRecord: (days, stage, bond) => `Best day ${days}, stage ${stage}, bond ${bond}.`,
      tetrisResult: (score, lines, level) => `${score} score, ${lines} lines, level ${level}.`,
      clickMonsterResult: (score, hits) => `${score} score, ${hits} hits.`,
      petRaisingResult: (days, stage, bond) => `Day ${days}, stage ${stage}, bond ${bond}.`,
    },
    games: {
      tetris: {
        name: "Tetris",
        eyebrow: "Precision Stack",
        summary:
          "A tighter block-stacking run with cleaner controls, a real next queue, and proper game-over rules.",
        details: "Keyboard controls, pause support, and score scaling by level.",
        rhythm: "Medium",
        controls: "Keyboard",
      },
      "click-monster": {
        name: "Click Monster",
        eyebrow: "Reaction Sprint",
        summary:
          "A faster target-hunt with a cleaner arena, persistent best score, and more stable timing.",
        details: "Short rounds, instant reposition on hit, with desktop-first play.",
        rhythm: "Fast",
        controls: "Mouse",
      },
      "pet-raising": {
        name: "Pocket Pal",
        eyebrow: "Care Loop",
        summary:
          "A turn-based companion run with saved progress, day phases, and light resource pressure.",
        details: "Five care actions, rotating habitat events, and one creature to raise into its final stage.",
        rhythm: "Measured",
        controls: "Mouse",
      },
    },
    notFound: {
      eyebrow: "Route missing",
      title: "This route does not exist.",
      description: "The hash path is not mapped to a game screen. Return to the arcade hub and launch a valid route from there.",
      button: "Back to hub",
    },
    tetris: {
      title: "Tetris",
      description:
        "Reducer-driven rules keep movement, locking, clearing, pause, and restart on one predictable path. The board now ends cleanly when the stack reaches the spawn line.",
      statusLabel: "Status",
      statuses: {
        idle: "Ready",
        running: "Running",
        paused: "Paused",
        over: "Game over",
        live: "Live",
      },
      stats: {
        score: "Score",
        lines: "Lines",
        drop: "Drop",
        clear: "Clear",
        levelShort: "L",
      },
      buttons: {
        start: "Start run",
        reset: "Reset board",
        resume: "Resume",
        pause: "Pause",
      },
      nextBlock: "Next block",
      controlsTitle: "Controls",
      controlsHint: "Key bindings are listed by action.",
      controlsList: [
        {
          keys: ["←"],
          action: "Move one column left.",
        },
        {
          keys: ["→"],
          action: "Move one column right.",
        },
        {
          keys: ["↑", "X"],
          action: "Rotate the active piece.",
        },
        {
          keys: ["↓"],
          action: "Soft drop.",
        },
        {
          keys: ["Space"],
          action: "Hard drop to the floor.",
        },
        {
          keys: ["P"],
          action: "Pause or resume.",
          detail: "This does not reset the board.",
        },
      ],
      boardTopHint: "Ghost preview and wall kicks are enabled.",
      boardMessages: {
        idle: "Board is idle. Start the run when you are ready.",
        running: "Keep the board flat. Doubles and triples are safer than panic drops.",
        paused: "Paused. Resume when you are ready.",
        over: "The stack reached the spawn line. Reset the board, then start when ready.",
      },
      pieceNames: {
        I: "Line",
        O: "Square",
        T: "Tee",
        S: "Snake",
        Z: "Zag",
        J: "Hook",
        L: "Elbow",
      },
    },
    clickMonster: {
      title: "Click Monster",
      description:
        "This arena is intentionally simple: one target, fixed round length, stable timing, and an always-visible restart path. Best score persists between sessions.",
      statusLabel: "Round status",
      timeLeftValue: (seconds) => `${seconds}s`,
      statuses: {
        idle: "Idle",
        running: "Live",
        over: "Finished",
      },
      stats: {
        score: "Score",
        best: "Best",
        hits: "Hits",
        pace: "Pace",
      },
      buttons: {
        start: "Start sprint",
        reset: "Reset round",
        startRound: "Start round",
        hitTarget: "Hit",
      },
      arenaRulesTitle: "Arena rules",
      arenaRules: {
        roundLength: (seconds) => `The round lasts ${seconds} seconds.`,
        moveInterval: (ms) => `The monster changes position every ${ms} ms.`,
        hitMove: "Every hit also forces an immediate reposition.",
        bestScore: "Best score is stored in local storage for this browser.",
      },
      arenaTitle: "Arena",
      arenaHeading: "Hit the moving target",
      arenaMessages: {
        idle: "Start the timer when you are ready.",
        running: "Tap the monster before it jumps again.",
        over: "Round complete. Reset, then start another sprint when ready.",
      },
      overlay: {
        idleEyebrow: "Ready set",
        overEyebrow: "Round complete",
        idleTitle: "Reaction check",
        overTitle: (score) => `${score} hits`,
        idleDescription: "One target, twenty seconds, no filler. Hit as many as you can.",
        overDescription: "The target stops cleanly at zero. Reset first, then start when ready.",
      },
      pacePerRound: (value) => `${value}/round`,
    },
    petRaising: {
      title: "Pocket Pal",
      description:
        "A compact pet-raising loop built for the current arcade shell: one companion, four phases per day, persistent save data, and enough pressure to make each action matter.",
      defaultPetName: "Nova Pal",
      petLabel: "Companion",
      statusLabel: "Care state",
      phaseLabel: "Clock",
      naming: {
        label: "Name",
        placeholder: "Enter a companion name",
        button: "Update name",
        maxLength: 16,
      },
      statuses: {
        idle: "Ready to adopt",
        running: "Care in progress",
        graduated: "Fully grown",
        over: "Needs reset",
      },
      phases: {
        morning: "Morning",
        afternoon: "Afternoon",
        evening: "Evening",
        night: "Night",
      },
      stageNames: {
        1: "Seedling",
        2: "Bright Buddy",
        3: "Star Bloom",
      },
      stats: {
        day: "Day",
        stage: "Stage",
        bond: "Bond",
        coins: "Coins",
        growth: "Growth",
        satiety: "Satiety",
        energy: "Energy",
        mood: "Mood",
        cleanliness: "Cleanliness",
        inventory: "Items",
        score: "Score",
      },
      buttons: {
        start: "Adopt pal",
        reset: "Reset save",
        startRun: "Start day one",
        raiseAgain: "Raise another",
      },
      guideTitle: "Care loop",
      guideItems: {
        allowance: (coins) => `A new day brings ${coins} care coins at the current stage.`,
        events: (days) => `A habitat event triggers every ${days} in-game days.`,
        graduation: (growth, bond) => `Reach ${growth} growth and ${bond} bond to graduate the run.`,
        shop: "Shop purchases do not advance the clock, so they work as emergency planning tools.",
        failure: "If any core need reaches zero, the run ends immediately.",
      },
      actionsTitle: "Actions",
      actions: {
        feed: {
          label: "Feed",
          detail: "Refill satiety and soften the routine before the next phase.",
          cost: (coins) => (coins === 0 ? "Free" : `${coins} coins`),
        },
        play: {
          label: "Play",
          detail: "Raise mood fast, strengthen the bond, and trade off some stamina.",
          cost: (coins) => (coins === 0 ? "Free" : `${coins} coins`),
        },
        clean: {
          label: "Clean",
          detail: "Restore cleanliness before the habitat starts dragging everything else down.",
          cost: (coins) => (coins === 0 ? "Free" : `${coins} coins`),
        },
        rest: {
          label: "Rest",
          detail: "Recover energy and smooth the curve after a heavy sequence.",
          cost: (coins) => (coins === 0 ? "Free" : `${coins} coins`),
        },
        train: {
          label: "Train",
          detail: "Push growth the hardest, but it taxes nearly every core stat.",
          cost: (coins) => (coins === 0 ? "Free" : `${coins} coins`),
        },
      },
      inventoryTitle: "Inventory",
      inventoryHeading: "Stored supplies",
      shopTitle: "Shop",
      shopHeading: "Emergency supplies",
      items: {
        snack: {
          label: "Snack pack",
          detail: "A quick satiety refill with a small mood bump.",
          stock: (count) => `Stock ${count}`,
          cost: (coins) => `${coins} coins`,
          buy: "Buy snack",
          use: "Use snack",
        },
        soap: {
          label: "Soap kit",
          detail: "Cleans the habitat fast and calms the routine a little.",
          stock: (count) => `Stock ${count}`,
          cost: (coins) => `${coins} coins`,
          buy: "Buy soap",
          use: "Use soap",
        },
        tonic: {
          label: "Tonic drop",
          detail: "Recovers energy and gives a small bond lift.",
          stock: (count) => `Stock ${count}`,
          cost: (coins) => `${coins} coins`,
          buy: "Buy tonic",
          use: "Use tonic",
        },
      },
      journal: {
        title: "Care log",
        heading: "Recent moments",
        empty: "No actions yet. Start the run and choose the first routine.",
        meta: (day, phase) => `Day ${day} / ${phase}`,
        actionBadge: "Action",
        eventBadge: "Event",
        purchaseBadge: "Shop",
        useBadge: "Use",
        actions: {
          feed: "Fed a warm meal and kept the routine stable.",
          play: "Played together and lifted the mood.",
          clean: "Cleaned the habitat before the mess snowballed.",
          rest: "Let the companion rest and recover energy.",
          train: "Ran a focused training block for faster growth.",
        },
        events: {
          "bonus-coins": "A supply drop landed nearby with extra care coins.",
          "cozy-nap": "The habitat lights dimmed and the companion caught a perfect nap.",
          "growth-spurt": "A sudden growth spurt pushed development forward.",
          "muddy-floor": "A muddy floor knocked cleanliness and mood backward.",
        },
        purchases: {
          snack: "Bought a snack pack for the next rough cycle.",
          soap: "Stocked a soap kit in case the habitat spirals.",
          tonic: "Picked up a tonic drop to cover future fatigue.",
        },
        uses: {
          snack: "Opened a snack pack and restored satiety on the spot.",
          soap: "Used a soap kit and cleaned up the habitat quickly.",
          tonic: "Used a tonic drop to recover energy and steady the bond.",
        },
      },
      overlay: {
        idleEyebrow: "Fresh adoption",
        runningEyebrow: "Current mood",
        graduatedEyebrow: "Growth complete",
        overEyebrow: "Routine collapsed",
        idleTitle: "Raise a pocket companion",
        graduatedTitle: (name) => `${name} is fully grown`,
        overTitle: (name) => `${name} needs a reset`,
        idleDescription:
          "One companion, four day phases, and a light economy. Balance the care loop and grow it into stage three.",
        runningDescription:
          "Each action advances the clock. Balance needs, build bond, and push growth without letting a core stat crash.",
        graduatedDescription: (days) =>
          `You cleared the run in ${days} days. Reset when you want to raise a new companion.`,
        overDescription:
          "One core need dropped to zero. Reset the save, then start another care run.",
      },
      messages: {
        steady: "Condition is stable. Keep the loop balanced rather than over-farming one stat.",
        warning: "One of the core needs is slipping. Recover it before the next cycle.",
        danger: "Critical condition. The next careless action can end the run.",
        graduated: "All goals are met. This companion is ready to graduate.",
        over: "The run has ended. Reset the save to start again.",
      },
    },
  },
  "zh-TW": {
    appName: "口袋遊樂場",
    languageToggleLabel: "語言",
    languageNames: {
      en: "EN",
      "zh-TW": "繁中",
    },
    backToArcade: "返回遊樂場",
    hub: {
      eyebrow: "口袋遊樂場",
      titleFirstLine: "小遊戲，",
      titleSecondLine: "更俐落的手感。",
      description:
        "現在改成統一的迷你遊樂場架構：單一 app shell、單一路由模式，並先以桌機操作為主。",
      stats: {
        games: "遊戲數",
        controls: "操作方式",
        stack: "技術堆疊",
      },
      statValues: {
        controls: "鍵盤、滑鼠",
        stack: "React + TypeScript + Vite",
      },
      singleScreen: "單頁體驗",
      openGame: "開啟遊戲",
      playNow: "立即遊玩",
    },
    hubSystem: {
      eyebrow: "系統紀錄",
      title: "持久化遊玩紀錄",
      description:
        "現在首頁會記住啟動次數、最佳成績、上次遊玩的遊戲，以及最近幾次完成的回合，資料會存在瀏覽器裡。",
      totalRuns: "總啟動次數",
      lastPlayed: "上次遊玩",
      recentRuns: "最近紀錄",
      bestRecords: "最佳成績",
      completedRuns: "完成回合",
      recentTitle: "最近活動",
      emptyRecent: "目前還沒有完成的遊戲紀錄。先開始一局，系統就會自動建立。",
      noLastPlayed: "還沒有啟動過遊戲",
      reset: "清空紀錄",
      resetConfirm: "要清空這個瀏覽器裡的所有遊樂場紀錄嗎？",
      tetrisRecord: (score, lines, level) => `最高 ${score} 分、${lines} 行、等級 ${level}。`,
      clickMonsterRecord: (score, hits) => `最高 ${score} 分，命中 ${hits} 次。`,
      petRaisingRecord: (days, stage, bond) => `最佳來到第 ${days} 天、階段 ${stage}、羈絆 ${bond}。`,
      tetrisResult: (score, lines, level) => `${score} 分、${lines} 行、等級 ${level}。`,
      clickMonsterResult: (score, hits) => `${score} 分，命中 ${hits} 次。`,
      petRaisingResult: (days, stage, bond) => `第 ${days} 天、階段 ${stage}、羈絆 ${bond}。`,
    },
    games: {
      tetris: {
        name: "俄羅斯方塊",
        eyebrow: "堆疊節奏",
        summary: "重整過的方塊堆疊玩法，控制更乾淨，有真正的下一塊預覽與正確的結束判定。",
        details: "支援鍵盤、暫停，以及依等級加速的分數節奏。",
        rhythm: "中速",
        controls: "鍵盤",
      },
      "click-monster": {
        name: "點擊怪物",
        eyebrow: "反應衝刺",
        summary: "更乾淨的目標點擊場地，保留最佳分數，計時與重定位也更穩定。",
        details: "短回合、命中立即換位，先以桌機操作為主。",
        rhythm: "快速",
        controls: "滑鼠",
      },
      "pet-raising": {
        name: "口袋夥伴",
        eyebrow: "養成循環",
        summary: "單畫面回合制養成，有存檔、日夜節奏與輕量資源壓力。",
        details: "五種照顧行動、週期事件，目標是把同一隻夥伴養到完成階段。",
        rhythm: "穩定",
        controls: "滑鼠",
      },
    },
    notFound: {
      eyebrow: "路由不存在",
      title: "這個頁面路徑沒有對應畫面。",
      description: "目前的 hash 路由沒有對應到任何遊戲。先回到首頁，再從遊樂場入口進入正確的畫面。",
      button: "返回首頁",
    },
    tetris: {
      title: "俄羅斯方塊",
      description:
        "現在由 reducer 統一管理移動、落地、消行、暫停與重設流程，規則更穩定，堆到出生線時也會正確結束。",
      statusLabel: "狀態",
      statuses: {
        idle: "待機",
        running: "進行中",
        paused: "已暫停",
        over: "遊戲結束",
        live: "即時",
      },
      stats: {
        score: "分數",
        lines: "消行",
        drop: "下落",
        clear: "本次",
        levelShort: "等級 ",
      },
      buttons: {
        start: "開始",
        reset: "重設棋盤",
        resume: "繼續",
        pause: "暫停",
      },
      nextBlock: "下一塊",
      controlsTitle: "操作說明",
      controlsHint: "按鍵和對應動作分開顯示，會比較好找。",
      controlsList: [
        {
          keys: ["←"],
          action: "往左移一格。",
        },
        {
          keys: ["→"],
          action: "往右移一格。",
        },
        {
          keys: ["↑", "X"],
          action: "旋轉目前方塊。",
        },
        {
          keys: ["↓"],
          action: "緩降。",
        },
        {
          keys: ["Space"],
          action: "直落到底。",
        },
        {
          keys: ["P"],
          action: "暫停或繼續。",
          detail: "不會直接重開這一局。",
        },
      ],
      boardTopHint: "已啟用幽靈預覽與簡易 wall kick。",
      boardMessages: {
        idle: "目前是待機狀態，準備好再按開始。",
        running: "盡量把地形鋪平，雙消和三消通常比慌張直落安全。",
        paused: "已暫停，準備好再繼續。",
        over: "方塊堆到出生線了。先重設棋盤，再由你決定何時開始。",
      },
      pieceNames: {
        I: "長條",
        O: "方塊",
        T: "T 型",
        S: "S 型",
        Z: "Z 型",
        J: "J 型",
        L: "L 型",
      },
    },
    clickMonster: {
      title: "點擊怪物",
      description:
        "這個場地刻意保持簡單：單一目標、固定回合長度、穩定計時，以及永遠看得到的重設入口；最佳分數會保留在瀏覽器裡。",
      statusLabel: "回合狀態",
      timeLeftValue: (seconds) => `${seconds} 秒`,
      statuses: {
        idle: "待機",
        running: "進行中",
        over: "已結束",
      },
      stats: {
        score: "分數",
        best: "最佳",
        hits: "命中",
        pace: "節奏",
      },
      buttons: {
        start: "開始衝刺",
        reset: "重設回合",
        startRound: "開始回合",
        hitTarget: "點擊",
      },
      arenaRulesTitle: "場地規則",
      arenaRules: {
        roundLength: (seconds) => `每回合共 ${seconds} 秒。`,
        moveInterval: (ms) => `怪物每 ${ms} 毫秒換一次位置。`,
        hitMove: "每次命中也會立即重新換位。",
        bestScore: "最佳分數會存在這個瀏覽器的 local storage。",
      },
      arenaTitle: "場地",
      arenaHeading: "打中移動中的目標",
      arenaMessages: {
        idle: "準備好再開始計時。",
        running: "在它跳走前先點中怪物。",
        over: "回合結束。先重設，再由你決定何時開始下一輪。",
      },
      overlay: {
        idleEyebrow: "準備好了嗎",
        overEyebrow: "回合結束",
        idleTitle: "反應測試",
        overTitle: (score) => `命中 ${score} 次`,
        idleDescription: "單一目標、二十秒、沒有多餘干擾。看看你能點中幾次。",
        overDescription: "時間歸零後會乾淨停下。先重設，再決定何時開始。",
      },
      pacePerRound: (value) => `每回合 ${value}`,
    },
    petRaising: {
      title: "口袋夥伴",
      description:
        "這是一個為目前遊樂場架構設計的精簡養成迴圈：單一夥伴、一天四個時段、持久化存檔，以及剛好足夠讓選擇有壓力的資源節奏。",
      defaultPetName: "新星夥伴",
      petLabel: "夥伴",
      statusLabel: "照顧狀態",
      phaseLabel: "時段",
      naming: {
        label: "名稱",
        placeholder: "替夥伴取個名字",
        button: "更新名稱",
        maxLength: 16,
      },
      statuses: {
        idle: "待領養",
        running: "照顧中",
        graduated: "養成完成",
        over: "需要重設",
      },
      phases: {
        morning: "早晨",
        afternoon: "午後",
        evening: "傍晚",
        night: "夜晚",
      },
      stageNames: {
        1: "幼苗期",
        2: "發光期",
        3: "綻放期",
      },
      stats: {
        day: "天數",
        stage: "階段",
        bond: "羈絆",
        coins: "金幣",
        growth: "成長",
        satiety: "飽足",
        energy: "體力",
        mood: "心情",
        cleanliness: "清潔",
        inventory: "道具",
        score: "評分",
      },
      buttons: {
        start: "領養夥伴",
        reset: "重設存檔",
        startRun: "從第一天開始",
        raiseAgain: "再養一隻",
      },
      guideTitle: "養成規則",
      guideItems: {
        allowance: (coins) => `每過一天，依目前階段可拿到 ${coins} 枚照顧金幣。`,
        events: (days) => `每經過 ${days} 個遊戲天數，就會觸發一次棲地事件。`,
        graduation: (growth, bond) => `成長達到 ${growth} 且羈絆達到 ${bond}，就能完成養成。`,
        shop: "商店購買不會推進時段，所以可以拿來做危機管理。",
        failure: "只要任一核心需求掉到零，這輪養成就會立刻結束。",
      },
      actionsTitle: "照顧行動",
      actions: {
        feed: {
          label: "餵食",
          detail: "快速補回飽足，也能稍微穩住整體節奏。",
          cost: (coins) => (coins === 0 ? "免費" : `${coins} 金幣`),
        },
        play: {
          label: "玩耍",
          detail: "心情和羈絆提升最快，但會消耗不少體力。",
          cost: (coins) => (coins === 0 ? "免費" : `${coins} 金幣`),
        },
        clean: {
          label: "清潔",
          detail: "把環境拉回穩定，避免髒亂拖垮其他需求。",
          cost: (coins) => (coins === 0 ? "免費" : `${coins} 金幣`),
        },
        rest: {
          label: "休息",
          detail: "回補體力，適合在高壓節奏後整理狀態。",
          cost: (coins) => (coins === 0 ? "免費" : `${coins} 金幣`),
        },
        train: {
          label: "訓練",
          detail: "成長提升最多，但幾乎所有核心數值都會被壓縮。",
          cost: (coins) => (coins === 0 ? "免費" : `${coins} 金幣`),
        },
      },
      inventoryTitle: "背包",
      inventoryHeading: "已持有的道具",
      shopTitle: "商店",
      shopHeading: "緊急補給",
      items: {
        snack: {
          label: "零食包",
          detail: "快速補回飽足，順便拉高一點心情。",
          stock: (count) => `庫存 ${count}`,
          cost: (coins) => `${coins} 金幣`,
          buy: "購買零食",
          use: "使用零食",
        },
        soap: {
          label: "清潔組",
          detail: "快速整理棲地，讓照顧節奏不要繼續失控。",
          stock: (count) => `庫存 ${count}`,
          cost: (coins) => `${coins} 金幣`,
          buy: "購買清潔組",
          use: "使用清潔組",
        },
        tonic: {
          label: "活力滴劑",
          detail: "補回體力，也能稍微提升羈絆。",
          stock: (count) => `庫存 ${count}`,
          cost: (coins) => `${coins} 金幣`,
          buy: "購買滴劑",
          use: "使用滴劑",
        },
      },
      journal: {
        title: "照顧紀錄",
        heading: "最近發生的事",
        empty: "目前還沒有任何行動。先開始，再決定第一個照顧節奏。",
        meta: (day, phase) => `第 ${day} 天 / ${phase}`,
        actionBadge: "行動",
        eventBadge: "事件",
        purchaseBadge: "商店",
        useBadge: "使用",
        actions: {
          feed: "餵了一餐，先把基本節奏穩住。",
          play: "一起玩耍，明顯拉高了心情。",
          clean: "把棲地整理乾淨，避免髒亂一路累積。",
          rest: "讓夥伴好好休息，補回了體力。",
          train: "安排了一次專注訓練，成長推進得更快。",
        },
        events: {
          "bonus-coins": "補給空投送來額外金幣，今天比較寬裕。",
          "cozy-nap": "棲地安靜下來，夥伴睡了一場很完整的午覺。",
          "growth-spurt": "突然出現成長爆發，發育往前推了一大段。",
          "muddy-floor": "地板突然變得泥濘，清潔和心情都被拖累了。",
        },
        purchases: {
          snack: "先買了一包零食，準備應付下一段壓力。",
          soap: "補了一組清潔用品，避免棲地狀況繼續惡化。",
          tonic: "先備好活力滴劑，留著處理疲勞危機。",
        },
        uses: {
          snack: "立刻用了零食包，把飽足拉了回來。",
          soap: "用了清潔組，快速把棲地整理乾淨。",
          tonic: "用了活力滴劑，體力和羈絆都回穩了一些。",
        },
      },
      overlay: {
        idleEyebrow: "新的領養",
        runningEyebrow: "目前狀態",
        graduatedEyebrow: "養成完成",
        overEyebrow: "節奏崩掉了",
        idleTitle: "開始養一隻口袋夥伴",
        graduatedTitle: (name) => `${name} 已經養成完成`,
        overTitle: (name) => `${name} 需要重新開始`,
        idleDescription: "單一夥伴、四個時段、輕量經濟。把照顧節奏維持住，並一路養到第三階段。",
        runningDescription: "每做一個行動就會推進時間。你要一邊平衡需求，一邊累積羈絆與成長，不能讓核心數值直接崩掉。",
        graduatedDescription: (days) => `你在第 ${days} 天完成了這輪養成。想再玩一輪時，先重設就好。`,
        overDescription: "有一項核心需求掉到零了。先重設存檔，再開始下一輪照顧。",
      },
      messages: {
        steady: "整體還算穩。重點不是把單一數值灌滿，而是讓循環不要失衡。",
        warning: "至少有一項核心需求開始滑落，下一輪最好先把它拉回來。",
        danger: "狀態很危險，再做錯一步就可能直接結束這輪。",
        graduated: "條件都達成了，這隻夥伴已經可以順利畢業。",
        over: "這輪養成已經結束。重設存檔後就能重新開始。",
      },
    },
  },
};

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  copy: Dictionary;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

function getInitialLocale(): Locale {
  if (typeof window === "undefined") {
    return "en";
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);

  if (stored === "en" || stored === "zh-TW") {
    return stored;
  }

  return window.navigator.language.toLowerCase().includes("zh") ? "zh-TW" : "en";
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      copy: dictionaries[locale],
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);

  if (!context) {
    throw new Error("useLocale must be used within LocaleProvider.");
  }

  return context;
}
