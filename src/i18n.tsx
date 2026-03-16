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
    tetrisResult: (score: number, lines: number, level: number) => string;
    clickMonsterResult: (score: number, hits: number) => string;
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
      tetrisResult: (score, lines, level) => `${score} score, ${lines} lines, level ${level}.`,
      clickMonsterResult: (score, hits) => `${score} score, ${hits} hits.`,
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
      tetrisResult: (score, lines, level) => `${score} 分、${lines} 行、等級 ${level}。`,
      clickMonsterResult: (score, hits) => `${score} 分，命中 ${hits} 次。`,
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
