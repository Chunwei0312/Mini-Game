import LanguageToggle from "../components/LanguageToggle";
import Panel from "../components/Panel";
import { useLocale } from "../i18n";

type Props = {
  onBackHome: () => void;
};

export default function NotFoundPage({ onBackHome }: Props) {
  const { copy, locale } = useLocale();

  return (
    <div className="app-shell" lang={locale}>
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <Panel className="hero-panel overflow-hidden p-7 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p className="eyebrow mb-0">{copy.notFound.eyebrow}</p>
                <LanguageToggle />
              </div>
              <h1 className="display-title text-4xl sm:text-5xl lg:text-6xl">
                {copy.notFound.title}
              </h1>
              <p className="mt-5 text-sm leading-7 text-slate-600 sm:text-base">
                {copy.notFound.description}
              </p>
              <button className="arcade-button mt-8" onClick={onBackHome} type="button">
                {copy.notFound.button}
              </button>
            </div>

            <div aria-hidden="true" className="hidden lg:block">
              <div className="tech-core" />
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
