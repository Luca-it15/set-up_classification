# Descrizione AWDF 2.0

`awdf-describe` genera `ai-setup.awdf` con istruzioni, configurazioni, componenti, relazioni esplicite, contratti, prove e limiti. `ai-setup.html` incorpora lo stesso report e apre nel browser la mappa interattiva e la scheda delle istruzioni.

La stessa skill supporta Codex, Claude Code e GitHub Copilot, con formati di configurazione e applicabilità distinti per client e superficie dichiarata. Il client che esegue la skill non determina quello descritto. Il profilo Copilot CLI non viene applicato automaticamente alle superfici IDE. Il limite concordato alle fonti iniziali Markdown resta `AGENTS.md` / `CLAUDE.md`: gli altri formati, incluse le istruzioni native Copilot, entrano solo se collegati dalle fonti ammesse.

La skill analizza le cartelle scelte e la cartella personale del client da cui viene lanciata. La raccolta parte dalle configurazioni riconosciute, da `AGENTS.md` e `CLAUDE.md` e dalle definizioni delle skill nei cataloghi supportati. Le cartelle personali ammettono anche `AGENTS.override.md` per Codex e `copilot-instructions.md` per GitHub Copilot CLI. Gli altri file possono entrare attraverso riferimenti operativi, importazioni o registrazioni esplicite. Il report conserva origine, posizione, catena e condizioni di consultazione.

README, documentazione, dipendenze, skill, plugin e agenti scollegati non vengono letti né inseriti nello snapshot. Una raccolta indicizzata con una consultazione esplicita compare come knowledge base anche se l’obbligo di consultarla resta incerto. Il report conserva scopo, indici e modalità di consultazione. I membri del corpus restano metadati. Il nome della cartella da solo non determina la classificazione.

Le configurazioni espongono le impostazioni dichiarate con valori sensibili oscurati. MCP e integrazioni mantengono lo stato abilitato, disabilitato o incompleto. La cronologia chat è esclusa dalla descrizione statica anche con `include_chat_history` attivo. I componenti manuali restano dichiarazioni dell'utente e non dimostrano collegamenti al tool. File mancanti, ambiguità, cicli e limiti di accesso vengono riportati senza ampliare il perimetro autorizzato.

Per aggiornare soltanto le copie già installate della skill: `node scripts/install-skill.mjs all --existing-only --skill=awdf-describe`. Aggiungere `--scope=project --workspace="percorso assoluto"` per le installazioni del progetto. Il comando non crea nuove installazioni e non aggiorna le altre skill.

Il validatore CLI e browser è condiviso; la CLI e l'importazione browser verificano anche hash e citazioni. Una descrizione ha `org.awdf.description` versione 2.0.0, snapshot e fonti strutturate. Il task path determina l'applicabilità delle istruzioni. Per cambiare scope rigenerare la descrizione.

La checklist è calcolata separatamente dal software. La valutazione contestuale e le esecuzioni osservate sono artefatti separati. I documenti AWDF precedenti vengono rifiutati con indicazione di rigenerare: nessuna conversione automatica.
