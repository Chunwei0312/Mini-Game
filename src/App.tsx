import { startTransition, useEffect, useState } from "react";
import { ArcadeSystemProvider } from "./arcadeSystem";
import { createHashPath, parseHashRoute, type RouteState } from "./appRouting";
import { findGameById, type GameId } from "./games";
import { LocaleProvider, useLocale } from "./i18n";
import GameHub from "./pages/GameHub";
import NotFoundPage from "./pages/NotFoundPage";

function navigateTo(gameId: GameId | null) {
  window.location.hash = createHashPath(gameId);
}

function AppContent() {
  const { copy } = useLocale();
  const [routeState, setRouteState] = useState<RouteState>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const syncRoute = () => {
      startTransition(() => {
        setRouteState(parseHashRoute(window.location.hash));
      });
    };

    syncRoute();
    window.addEventListener("hashchange", syncRoute);

    return () => {
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  useEffect(() => {
    if (routeState.kind === "game") {
      const currentGame = findGameById(routeState.gameId);
      document.title = currentGame
        ? `${copy.games[currentGame.id].name} | ${copy.appName}`
        : copy.appName;
      return;
    }

    document.title = routeState.kind === "not-found" ? `${copy.notFound.title} | ${copy.appName}` : copy.appName;
  }, [copy, routeState]);

  if (routeState.kind === "game") {
    const currentGame = findGameById(routeState.gameId);

    if (currentGame) {
      const GameComponent = currentGame.component;
      return <GameComponent onBack={() => navigateTo(null)} />;
    }
  }

  if (routeState.kind === "not-found") {
    return <NotFoundPage onBackHome={() => navigateTo(null)} />;
  }

  return <GameHub onSelect={(gameId) => navigateTo(gameId)} />;
}

export default function App() {
  return (
    <LocaleProvider>
      <ArcadeSystemProvider>
        <AppContent />
      </ArcadeSystemProvider>
    </LocaleProvider>
  );
}
