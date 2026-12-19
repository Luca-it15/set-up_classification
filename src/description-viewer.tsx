import { LanguagePicker } from "./components/LanguagePicker.tsx";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { SetupGraph } from "./components/SetupGraph.tsx";
import { DescriptionPage } from "./components/DescriptionPage.tsx";
import {
  useLanguage,
  normalizeLanguage,
  setLanguage,
  t,
} from "./i18n/index.ts";
import { loadPaletteConfigs } from "./utils/appUtils.ts";
import "./styles.css";
import "./ux.css";

const { report, viewer, history } = JSON.parse(
  document.getElementById("awdf-data")!.textContent!,
);
let initial = viewer?.language;
try {
  initial =
    new URL(location.href).searchParams.get("lang") ||
    localStorage.getItem("atlas.language") ||
    initial;
} catch {}
setLanguage(normalizeLanguage(initial));
const palettes = loadPaletteConfigs({ viewer });

function DescriptionViewer() {
  const language = useLanguage();
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = report.workspace.name + " · " + t("Descrizione del setup");
  }, [language]);
  const [theme, setTheme] = useState(viewer?.palette || "dark");
  const palette = palettes[theme];
  const [showMap, setShowMap] = useState(true);
  return (
    <main
      className={`app standalone ${palette.mode}`}
      style={{
        "--canvas": palette.canvas.background,
        "--grid": palette.canvas.grid,
        "--ink": palette.centralTool.text,
        "--central": palette.centralTool.background,
        "--central-border": palette.centralTool.border,
      }}
    >
      <a className="skip-link" href="#active-panel">
        {t("Vai al contenuto")}
      </a>
      <header className="app-header">
        <div className="brand">
          <div>
            <strong>
              AI Setup <em>Atlas</em>
            </strong>
            <span>{report.workspace.name}</span>
          </div>
        </div>
      </header>
      <nav className="view-tabs" aria-label={t("Sezioni del report")}>
        <button
          className={showMap ? "active" : ""}
          aria-pressed={showMap}
          onClick={() => setShowMap(true)}
        >
          {t("Mappa setup")}
        </button>
        <button
          className={!showMap ? "active" : ""}
          aria-pressed={!showMap}
          onClick={() => setShowMap(false)}
        >
          {t("Descrizione")}
        </button>
        <LanguagePicker offline />
        <button
          onClick={() => setTheme(palette.mode === "dark" ? "light" : "dark")}
        >
          {t(palette.mode === "dark" ? "Tema chiaro" : "Tema scuro")}
        </button>
      </nav>
      <div id="active-panel" tabIndex={-1}>
        <div hidden={!showMap}>
          <SetupGraph history={history} report={report} palette={palette} />
        </div>
        {!showMap && <DescriptionPage report={report} />}
      </div>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<DescriptionViewer />);
