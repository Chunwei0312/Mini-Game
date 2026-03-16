import { useLocale, type Locale } from "../i18n";

export default function LanguageToggle() {
  const { locale, setLocale, copy } = useLocale();

  const locales: Locale[] = ["en", "zh-TW"];

  return (
    <div
      aria-label={copy.languageToggleLabel}
      className="inline-flex items-center gap-1 rounded-full border border-cyan-300/30 bg-white/24 p-1 shadow-[0_18px_34px_rgba(2,20,38,0.18)] backdrop-blur-md"
      role="group"
    >
      <span className="px-3 text-xs font-semibold uppercase tracking-[0.18em] text-sky-900/58">
        {copy.languageToggleLabel}
      </span>
      {locales.map((nextLocale) => {
        const active = nextLocale === locale;

        return (
          <button
            aria-pressed={active}
            key={nextLocale}
            className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
              active
                ? "border border-cyan-200/30 bg-[linear-gradient(135deg,_rgba(16,127,247,0.94),_rgba(27,200,255,0.96))] text-white shadow-[0_10px_24px_rgba(14,127,247,0.28)]"
                : "text-sky-900/76 hover:bg-white/34"
            }`}
            lang={nextLocale}
            onClick={() => setLocale(nextLocale)}
            type="button"
          >
            {copy.languageNames[nextLocale]}
          </button>
        );
      })}
    </div>
  );
}
