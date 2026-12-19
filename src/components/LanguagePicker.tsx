import { LANGUAGES, setLanguage, t, useLanguage } from "../i18n/index.ts";
export function LanguagePicker({ offline = false }) {
  const language = useLanguage();
  return (
    <select
      className="atlas-language"
      aria-label={t("Lingua dell’interfaccia")}
      value={language}
      onChange={(event) => {
        const code = event.target.value;
        setLanguage(code);
        if (offline)
          try {
            localStorage.setItem("atlas.language", code);
          } catch {
            /* file:// may disable storage */
          }
      }}
    >
      {LANGUAGES.map((item) => (
        <option lang={item.code} key={item.code} value={item.code}>
          {item.label}
        </option>
      ))}
    </select>
  );
}
