import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SetupGraph } from './components/SetupGraph.jsx';
import { DescriptionPage } from './components/DescriptionPage.jsx';
import { normalizeLanguage, setLanguage, t } from './i18n/index.js';
import { loadPaletteConfigs } from './utils/appUtils.js';
import './styles.css';
import './ux.css';

const { report, viewer } = JSON.parse(document.getElementById('awdf-data').textContent);
document.documentElement.lang = normalizeLanguage(viewer?.language);
setLanguage(viewer?.language);
document.title = `${report.workspace.name} · ${t('Descrizione del setup')}`;

const palette = loadPaletteConfigs({ viewer })[viewer?.palette || 'dark'];

function DescriptionViewer() {
  const [showMap, setShowMap] = useState(true);
  return <main className={`app ${palette.mode}`} style={{
    '--canvas': palette.canvas.background, '--grid': palette.canvas.grid,
    '--ink': palette.centralTool.text, '--central': palette.centralTool.background,
    '--central-border': palette.centralTool.border
  }}>
    <a className="skip-link" href="#active-panel">{t('Vai al contenuto')}</a>
    <header className="app-header">
      <div className="brand"><div><strong>AI Setup <em>Atlas</em></strong><span>{report.workspace.name}</span></div></div>
    </header>
    <nav className="view-tabs" aria-label={t('Sezioni del report')}>
      <button className={showMap ? 'active' : ''} aria-pressed={showMap} onClick={() => setShowMap(true)}>{t('Mappa setup')}</button>
      <button className={!showMap ? 'active' : ''} aria-pressed={!showMap} onClick={() => setShowMap(false)}>{t('Descrizione')}</button>
    </nav>
    <div id="active-panel" tabIndex={-1}>
      <div hidden={!showMap}><SetupGraph report={report} palette={palette}/></div>
      {!showMap && <DescriptionPage report={report}/>}
    </div>
  </main>;
}

createRoot(document.getElementById('root')).render(<DescriptionViewer/>);
