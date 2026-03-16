import type { ReactNode } from "react";
import { useLocale } from "../i18n";
import LanguageToggle from "./LanguageToggle";
import Panel from "./Panel";

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  onBack: () => void;
  sidebar: ReactNode;
  children: ReactNode;
};

export default function GameLayout({
  eyebrow,
  title,
  description,
  onBack,
  sidebar,
  children,
}: Props) {
  const { copy, locale } = useLocale();

  return (
    <div className="app-shell" lang={locale}>
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <Panel className="hero-panel overflow-hidden p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <button
                  className="arcade-button arcade-button--ghost"
                  onClick={onBack}
                  type="button"
                >
                  {copy.backToArcade}
                </button>
                <div className="lg:hidden">
                  <LanguageToggle />
                </div>
              </div>
              <p className="eyebrow mb-3">{eyebrow}</p>
              <h1 className="display-title text-4xl sm:text-5xl">{title}</h1>
              <p className="mt-4 max-w-2xl text-sm text-slate-600 sm:text-base">
                {description}
              </p>
            </div>
            <div className="hidden lg:block">
              <LanguageToggle />
              <div aria-hidden="true" className="tech-core mt-4" />
            </div>
          </div>
        </Panel>

        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="flex flex-col gap-6">{sidebar}</aside>
          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
