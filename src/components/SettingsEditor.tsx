import { t } from '../i18n/index.ts';
import { useEffect, useRef, useState } from 'react';
import {fetchJson} from '../utils/http.ts';
import { LANGUAGES, normalizeLanguage, setLanguage } from '../i18n/index.ts';
import { SETUP_COMPONENT_TYPES } from '../data.ts';

function ColorField({ label, value, onChange }) {
  return <label className="color-field"><span>{label}</span><div><input type="color" value={value} onChange={event => onChange(event.target.value)} aria-label={`${t('Colore')} ${label}`} /><code>{value.toUpperCase()}</code></div></label>;
}

const makeManualComponent = (type = 'tool') => ({
  id: `manual_${crypto.randomUUID().replaceAll('-', '').slice(0, 16)}`,
  type,
  name: '',
  description: '',
  path: null,
  elements: []
});

function ManualComponentEditor({ component, depth = 0, onChange, onRemove, errors={} }) {
  const definition = SETUP_COMPONENT_TYPES.find(item => item.id === component.type) || SETUP_COMPONENT_TYPES.at(-1);
  const elements = component.elements || [];
  const update = patch => onChange({ ...component, ...patch });
  const updateElement = (index, value) => update({ elements: elements.map((item, cursor) => cursor === index ? value : item) });
  const removeElement = index => update({ elements: elements.filter((_, cursor) => cursor !== index) });
  return <article className={`manual-component depth-${Math.min(depth, 2)}`}>
    <header><div><span>{depth ? t("ELEMENTO") : t("COMPONENTE")}</span><strong>{component.name || t("Senza nome")}</strong></div><button className="remove-folder" onClick={onRemove} aria-label={`${t('Rimuovi')} ${component.name || t('Componente')}`}>×</button></header>
    <div className="settings-grid manual-component-fields">
      <label><span>{t("Tipo")}</span><select value={component.type} onChange={event => update({ type: event.target.value })}>{SETUP_COMPONENT_TYPES.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
      <label><span>{t("Nome")}</span><input value={component.name} aria-invalid={!!errors[component.id]&&!component.name.trim()} aria-describedby={errors[component.id]&&!component.name.trim()?component.id+'-error':undefined} onChange={event => update({ name: event.target.value })} placeholder={definition.label} />{errors[component.id]&&!component.name.trim()&&<small className="field-error" id={component.id+'-error'}>{t('Assegna un nome al componente.')}</small>}</label>
      <label className="wide"><span>{t("Descrizione")}</span><textarea className="resize-none" value={component.description} onChange={event => update({ description: event.target.value })} placeholder={t("Scopo, responsabilità e modalità d'uso")} /></label>
      <label className="wide"><span>{t("Path o riferimento (opzionale)")}</span><input value={component.path || ''} onChange={event => update({ path: event.target.value || null })} placeholder={t("Path locale, URL o identificatore esterno")} /></label>
    </div>
    <p className="component-definition">{definition.description}</p>
    {elements.length > 0 && <div className="manual-elements">{elements.map((element, index) => <ManualComponentEditor key={element.id} component={element} depth={depth + 1} onChange={value => updateElement(index, value)} onRemove={() => removeElement(index)} errors={errors} />)}</div>}
    {depth < 2 && <button className="ghost add-element" onClick={() => update({ elements: [...elements, makeManualComponent('document')] })}>{t("+ Aggiungi elemento interno")}</button>}
  </article>;
}

export function SettingsEditor({ settings, setSettings, section, setSection, paletteId, setPaletteId, palette, groups, updateColor, reset, importSettings, exportSettings, notice, saving, save, close, setNotice, openBuilder, dirty }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [errors,setErrors]=useState({folders:{},components:{}});
  const absolute=value=>/^(?:[A-Za-z]:[\\/]|\/|\\\\[^\\]+\\[^\\]+)/.test(value.trim());
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    element.showModal();
    return () => { element.close(); requestAnimationFrame(() => (previous instanceof HTMLElement || previous instanceof SVGElement) && previous.focus()); };
  }, []);
  const workspace = settings.workspace || { folders: [], excluded: [] };
  const manualComponents = settings.manual_components || [];
  const updateWorkspace = patch => setSettings(current => ({ ...current, workspace: { ...current.workspace, ...patch } }));
  const updateManualComponents = value => setSettings(current => ({ ...current, manual_components: value }));
  const updateManualComponent = (index, value) => updateManualComponents(manualComponents.map((item, cursor) => cursor === index ? value : item));
  const removeManualComponent = index => updateManualComponents(manualComponents.filter((_, cursor) => cursor !== index));
  const updateFolder = (index, value) => updateWorkspace({ folders: workspace.folders.map((folder, cursor) => cursor === index ? value : folder) });
  const chooseFolder = async index => {
    try {
      const result = await fetchJson<{ path: string | null }>('/api/select-folder', { method: 'POST', timeoutMs:120000 });
      if (result.path) {
        updateFolder(index, result.path);
        setNotice(t("Path assoluto acquisito dal selettore di sistema. Premi Salva per confermare."));
      }
    } catch (error) { setNotice(`Cartella non selezionata: ${error.message}`); }
  };
  const submit = () => {
    const next={folders:{},components:{}};
    if(!workspace.folders.length)updateWorkspace({folders:['']});
    (workspace.folders.length?workspace.folders:['']).forEach((folder,index)=>{if(!absolute(folder))next.folders[index]=true;});
    const visit=items=>items.forEach(item=>{if(!item.name.trim())next.components[item.id]=true;visit(item.elements||[]);});visit(manualComponents);
    setErrors(next);
    if(Object.keys(next.folders).length||Object.keys(next.components).length){
      setSection(Object.keys(next.folders).length?'workspace':'components');
      requestAnimationFrame(()=>{const invalid=dialog.current.querySelector<HTMLElement>('[aria-invalid="true"]');invalid?.focus();invalid?.scrollIntoView({block:'nearest'});});return;
    }
    save(workspace);
  };
  return <dialog ref={dialog} className="modal-backdrop" aria-label={t("Impostazioni")} onCancel={event => { event.preventDefault(); if (!saving) close(); }}><section className="palette-modal settings-editor"><fieldset className="settings-fields" disabled={saving}><header><div><p className="eyebrow">{t("CONFIGURAZIONE")}</p><h2>{t("Impostazioni")}</h2></div><button aria-label={t("Chiudi settings")} disabled={saving} title={t("Chiudi")} onClick={close}>×</button></header><p className="settings-draft-state" role="status">{dirty?t('Modifiche non salvate. Chiudendo, la bozza rimane disponibile in questa sessione.'):t('Impostazioni salvate')}</p><p>{t("Workspace, componenti dichiarati e aspetto restano nel file locale. La scansione unisce gli elementi manuali alle evidenze rilevate automaticamente.")}</p>{!settings.initialized && openBuilder && <button type="button" onClick={openBuilder}>{t("Costruisci senza scansione")}</button>}<nav className="settings-tabs" aria-label={t('Sezioni delle impostazioni')}><button aria-pressed={section==='workspace'} className={section === 'workspace' ? 'active' : ''} onClick={() => setSection('workspace')}>{t("Workspace")}</button><button aria-pressed={section==='components'} className={section === 'components' ? 'active' : ''} onClick={() => setSection('components')}>{t("Componenti manuali")}</button><button aria-pressed={section==='palette'} className={section === 'palette' ? 'active' : ''} onClick={() => setSection('palette')}>{t("Palette colori")}</button></nav>
    {section === 'workspace' && <div className="workspace-settings"><div className="settings-grid"><label className="wide"><span>{t("Lingua dell’interfaccia")}</span><select value={normalizeLanguage(settings.viewer?.language)} onChange={event => { const language = event.target.value; setLanguage(language); setSettings(current => ({ ...current, viewer: { ...current.viewer, language } })); }}><option value="it" lang="it">Italiano</option><option value="en" lang="en">English</option><option value="es" lang="es">Español</option><option value="fr" lang="fr">Français</option><option value="de" lang="de">Deutsch</option><option value="pt" lang="pt">Português</option></select><small className="settings-field-help">{t("La lingua cambia subito. Salva per mantenerla nelle impostazioni.")}</small></label></div><div className="settings-grid"><label><span>{t("Nome workspace")}</span><input value={workspace.name || ''} onChange={event => updateWorkspace({ name: event.target.value })} placeholder={t("Il mio setup AI")} /></label><label><span>{t("Tipo")}</span><select value={workspace.type || 'project'} onChange={event => updateWorkspace({ type: event.target.value })}><option value="project">{t("Progetto")}</option><option value="personal">{t("Personale")}</option><option value="team">Team</option><option value="organization">{t("Organizzazione")}</option><option value="unknown">{t("Non specificato")}</option></select></label><label className="wide"><span>{t("Scopo")}</span><input value={workspace.purpose || ''} onChange={event => updateWorkspace({ purpose: event.target.value })} placeholder={t("Cosa deve valutare questo workspace")} /></label></div><section className="folder-settings"><div className="palette-section-title"><div><h3>{t("Cartelle autorizzate")}</h3><span>{t("Solo path assoluti analizzati")}</span></div><button onClick={() => updateWorkspace({ folders: [...(workspace.folders || []), ''] })}>{t("+ Aggiungi path")}</button></div>{workspace.folders?.length ? workspace.folders.map((folder, index) => <div className="folder-row" key={index}><button className="folder-picker" onClick={() => chooseFolder(index)} title={t("Apri il selettore cartelle di sistema")}>📁 <span>{folder || t("Scegli cartella")}</span></button><input aria-invalid={!!errors.folders[index]&&!absolute(folder)} aria-describedby={errors.folders[index]&&!absolute(folder)?'folder-error-'+index:undefined} value={folder} onChange={event => updateFolder(index, event.target.value)} placeholder="C:\\progetti\\cartella oppure /home/me/progetto" aria-label={`${t('Path cartella')} ${index + 1}`} /><button className="remove-folder" onClick={() => updateWorkspace({ folders: workspace.folders.filter((_, cursor) => cursor !== index) })} aria-label={`${t('Rimuovi')} ${folder || t('Cartella')}`}>×</button>{errors.folders[index]&&!absolute(folder)&&<small className="field-error" id={'folder-error-'+index}>{t('Inserisci un percorso assoluto valido.')}</small>}</div>) : <button className="empty-workspace" onClick={() => updateWorkspace({ folders: [''] })}>{t("Configura la prima cartella del setup")}</button>}</section><div className="settings-grid"><label><span>{t("Policy path nel report")}</span><select value={workspace.path_policy || 'relative'} onChange={event => updateWorkspace({ path_policy: event.target.value })}><option value="relative">{t("Relativi")}</option><option value="anonymized">{t("Anonimizzati")}</option><option value="absolute">{t("Assoluti")}</option></select></label><label><span>{t("Livello analisi")}</span><select value={workspace.analysis_level || 'deep'} onChange={event => updateWorkspace({ analysis_level: event.target.value })}><option value="inventory">{t("Inventario")}</option><option value="standard">Standard</option><option value="deep">{t("Deep")}</option></select></label><label className="wide"><span>{t("Tool AI di riferimento (override opzionale)")}</span><select value={workspace.reference_tool || 'auto'} onChange={event => updateWorkspace({ reference_tool: event.target.value })}><option value="auto">{t("Auto — nessuna scelta forzata")}</option><option value="codex">Codex (OpenAI)</option><option value="claude_code">Claude Code (Anthropic)</option><option value="github_copilot">GitHub Copilot</option></select><small className="settings-field-help">{t("Auto lascia che il classificatore valuti le evidenze senza forzare un tool. Qualsiasi altra scelta è una dichiarazione esplicita del tool di riferimento.")}</small></label><label className="wide settings-checkbox"><input type="checkbox" checked={workspace.include_chat_history === true} onChange={event => updateWorkspace({ include_chat_history: event.target.checked })} /><span>{t("Includi cronologia chat (opt-in)")}</span><small className="settings-field-help">{t("Disattivato per impostazione predefinita. Se attivo, vengono letti solo prompt recenti dalle cartelle autorizzate con redazione best-effort; non è una garanzia di rimozione completa dei segreti.")}</small></label></div></div>}
    {section === 'components' && <div className="manual-components-settings"><section className="component-taxonomy"><h3>{t("Cosa compone un setup")}</h3><p>{t("Ogni voce ha un tipo semantico preciso. Un componente può contenere elementi: per esempio una knowledge base contiene fonti, un plugin contiene capacità, un workflow contiene passaggi.")}</p><div>{SETUP_COMPONENT_TYPES.map(item => <span key={item.id} title={item.description}>{item.label}</span>)}</div></section><div className="palette-section-title"><div><h3>{t("Componenti dichiarati")}</h3><span>{t("Salvati nei settings e marcati come dichiarati")}</span></div><button onClick={() => updateManualComponents([...manualComponents, makeManualComponent()])}>{t("+ Aggiungi componente")}</button></div>{manualComponents.length ? <div className="manual-component-list">{manualComponents.map((component, index) => <ManualComponentEditor key={component.id} component={component} onChange={value => updateManualComponent(index, value)} onRemove={() => removeManualComponent(index)} errors={errors.components} />)}</div> : <button className="empty-workspace" onClick={() => updateManualComponents([makeManualComponent()])}>{t("Aggiungi il primo componente non rilevabile automaticamente")}</button>}</div>}
    {section === 'palette' && <div className="palette-settings"><section className="theme-choice"><button className={paletteId === 'dark' ? 'active' : ''} onClick={() => setPaletteId('dark')}><i className="theme-preview dark-preview" /><span><strong>{t("Dark")}</strong><small>{t("Canvas scuro")}</small></span></button><button className={paletteId === 'light' ? 'active' : ''} onClick={() => setPaletteId('light')}><i className="theme-preview light-preview" /><span><strong>{t("Light")}</strong><small>{t("Canvas chiaro")}</small></span></button></section><div className="palette-columns"><section><div className="palette-section-title"><h3>{t("Struttura")}</h3><span>{t("Canvas e nodo centrale")}</span></div><div className="color-grid"><ColorField label={t("Sfondo canvas")} value={palette.canvas.background} onChange={value => updateColor('canvas', 'background', value)} /><ColorField label={t("Griglia")} value={palette.canvas.grid} onChange={value => updateColor('canvas', 'grid', value)} /><ColorField label={t("Nodo centrale")} value={palette.centralTool.background} onChange={value => updateColor('centralTool', 'background', value)} /><ColorField label={t("Bordo centrale")} value={palette.centralTool.border} onChange={value => updateColor('centralTool', 'border', value)} /><ColorField label={t("Testo centrale")} value={palette.centralTool.text} onChange={value => updateColor('centralTool', 'text', value)} /></div></section><section><div className="palette-section-title"><h3>{t("Componenti")}</h3><span>{t("Colore di nodi e collegamenti")}</span></div><div className="color-grid component-colors">{groups.map(group => <ColorField key={group.id} label={group.label} value={palette.categories[group.id] || '#94a3b8'} onChange={value => updateColor('categories', group.id, value)} />)}</div></section></div></div>}
    {notice && <p className="settings-feedback" role="status" aria-live="polite">{t(notice)}</p>}<footer className="settings-footer"><button className="ghost" onClick={importSettings}>{t("Importa backup")}</button><button className="ghost" onClick={exportSettings}>{t("Esporta backup")}</button>{section === 'palette' && <button className="ghost" onClick={reset}>{t("Ripristina")} {paletteId}</button>}<button disabled={saving} aria-busy={saving} onClick={submit}>{saving ? t("Salvataggio…") : t("Salva")}</button></footer></fieldset></section></dialog>;
}
