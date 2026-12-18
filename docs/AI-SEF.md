# Preparare una Setup Review con Atlas

Atlas prepara una fonte tecnica per Q1 (accuratezza del manifest) e Q2 (modifiche potenzialmente materiali) della [Setup Review AI-SEF](https://github.com/Luca-it15/ai-sef/blob/main/ai-sef-setup-review/SKILL.md). Il formato AWDF rimane indipendente. Il registro e la skill di review si installano dal progetto AI-SEF.

## Prova locale

```powershell
node scripts/ai-sef-inspect.mts examples/codex-workspace.ai-setup.json
```

Per una prima osservazione ometti `--previous`. Conserva gli originali AWDF in un archivio autorizzato prima di rigenerarli. Il JSON di ispezione non sostituisce un originale per il confronto successivo. Scegli esplicitamente le versioni della stessa istanza (team, famiglia di task, configurazione e intervallo). Nomi e radici relative uguali possono identificare progetti diversi.

```powershell
node scripts/ai-sef-inspect.mts ai-setup.awdf --previous precedente.awdf --policy regole.json
```

Esempio di regole facoltative con percorsi esatti, rispettando maiuscole e separatori del report.

```json
{"required":["AGENTS.md"],"forbidden":[".codex/legacy.toml"]}
```

La presenza di un percorso nell’inventario o nei file acquisiti è un indizio. Un elemento obbligatorio assente o uno vietato rilevato richiede approfondimento. Non vengono dedotti permessi effettivi. Le regole sono controlli locali scelti dal team.

## Registrazione esplicita

Verifica che il registro possa contenere nomi, percorsi, identificativi e hash. L’ispezione esclude gli estratti delle istruzioni. Per registrare una fonte usa un registro già inizializzato e il Setup ID confermato.

```powershell
node scripts/ai-sef-inspect.mts ai-setup.awdf --previous precedente.awdf --wiki-root ./ai-sef-wiki --setup-id TEAM-BUGFIX
```

Il comando crea una coppia di file collegati in `raw/sources/` e `wiki/sources/`, senza sovrascrivere fonti esistenti. Il nome include un prefisso del digest SHA-256 del JSON. Lo snapshot è referenziato tramite ID. Il comando non copia il report integrale e non modifica manifest, log, indici o decisioni.

Passa la nota alla skill `ai-sef-setup-review`. Collega la nota alla review e all’indice delle fonti, aggiorna il log ed esegui `sync-index` e `lint` con la CLI del registro. La skill facoltativa `ai-sef-inspect` guida questi passaggi. Se hai solo Atlas puoi esportare i file a mano e collegarli secondo le regole del tuo registro.

## Interpretazione

- I canali, le skill, i connettori, le istruzioni e le raccolte alimentano rispettivamente channels, skills, connectors, instructions e knowledge_sources. Configurazioni e risorse di supporto restano separate.
- La CLI e Atlas validano entrambi i documenti e l’integrità degli snapshot. Il confronto richiede stesso nome del workspace, radici, esclusioni, livello e percorso del task. Il report precedente non può essere successivo al corrente.
- La chiave di confronto combina tipo, percorso e nome. Spostamenti e rinomine appaiono come rimozione e aggiunta. Cambiamenti di stato, sottotipo, applicabilità delle istruzioni e hash acquisiti possono produrre modifiche. I file troncati e la redazione limitano la copertura. Verifica a parte relazioni, policy esterne e condizioni operative.
- `changes: null` indica la prima osservazione. Un elenco vuoto riguarda solo gli elementi confrontati. La review conferma materialità, rischio, autonomia, controlli, versione, benefici e costi. Nessun punteggio automatico di efficacia o valutazione individuale.

## Installare la skill su più client

Esegui il comando del client scelto dal checkout Atlas con le dipendenze installate. Aggiungi --workspace="D:/percorso/progetto" per una cartella diversa. Per l'installazione personale sostituisci --scope=project con --scope=user.

```powershell
npm run ai-sef:copilot -- --scope=project
npm run ai-sef:claude -- --scope=project
npm run ai-sef:codex -- --scope=project
npm run skill:install -- all --scope=project --skill=ai-sef-inspect --dry-run
```

Le cartelle di progetto sono .github/skills, .claude/skills e .agents/skills. Per Copilot personale viene usata .copilot/skills. L'installer non modifica hook o permessi.

## Materialità e dashboard

Nella scheda AI-SEF scarica il modello del contesto, compilalo e ricaricalo. Oppure usa la CLI con --context contesto.json. Esempio con valori illustrativi.

```json
{
  "current": {
    "setup_id":"TEAM-BUGFIX", "team":"Prodotto", "task_family":"Bugfix",
    "version":"2", "risk_tier":2, "next_review":"2027-01-15",
    "permission":"branch-write", "control":"review obbligatoria"
  },
  "previous": {
    "setup_id":"TEAM-BUGFIX", "team":"Prodotto", "task_family":"Bugfix",
    "version":"1", "risk_tier":1, "permission":"read-only", "control":"review obbligatoria"
  }
}
```

Ometti previous se manca il report precedente. I primi quattro campi sono stringhe obbligatorie. Il livello di rischio è un intero da 1 a 3. Le altre dimensioni dichiarabili come testo sono model, agent, skill, knowledge, instruction, autonomy. Evita informazioni personali e segreti, perché il contesto è incluso negli export.

La classificazione segnala una variazione dichiarata quando i valori sono diversi. In assenza di una variazione dichiarata segnala come candidate le differenze tecniche associate alla dimensione, anche se il valore dichiarato è invariato. Si considerano i tipi delle risorse, i file nelle raccolte e alcune chiavi esplicite TOML e JSON, tra cui model, model_provider, sandbox_mode, approval_policy e permissions. Il riconoscimento è euristico. Le differenze senza corrispondenza restano visibili. I cambiamenti relativi a rischio, permessi, autonomia e controlli richiedono un riesame prioritario. Il team conferma la rilevanza e decide se aggiornare la versione.

Nella scheda Organizzazione importa insieme i JSON delle ispezioni con contesto (anche da raw/sources) e delle prove. L'app mostra l'ispezione più recente per team, setup e famiglia di task. Filtra per team ed esporta il riepilogo. Conserva gli originali per riaprire la vista. Le importazioni restano nella memoria della pagina. Usa esclusivamente fonti attendibili, perché i JSON non sono firmati.

## Misurare l'efficacia

Definisci prima il task, gli input, i criteri di successo e una procedura ripetibile. Lavora sul checkout corrispondente al report e agli output dell'agente. Esegui lo stesso comando di verifica, con gli stessi test e dati, su ogni versione. Cambia identificativo del protocollo quando cambia il contenuto della verifica. Il digest riguarda gli argomenti del comando, non il contenuto dei file. Il comando viene eseguito nella directory corrente con i tuoi permessi. Usa solo eseguibili e argomenti che hai verificato.

```powershell
node scripts/ai-sef-benchmark.mts ai-setup.awdf --context contesto.json --task fix-01 --protocol regressione-v1 --out prova-01.json -- node --test scripts/test-ai-sef.mts
node scripts/ai-sef-benchmark.mts ai-setup.awdf --context contesto.json --task fix-01 --protocol regressione-v1 --run prompt-run.json --out prova-02.json -- node --test scripts/test-ai-sef.mts
```

Il primo comando misura soltanto la verifica locale. Il secondo richiede una run AWDF dello stesso report, conclusa con risultati nativi e un evento terminale. La durata della sessione include il tempo fino alla chiusura. La provenienza nativa è dichiarata nel file, senza autenticazione esterna. Il runner non avvia agenti e non dimostra che l'output esaminato sia stato prodotto dalla run. Usa una nuova run per ogni replica. Le opzioni facoltative --review-minutes, --tokens e --cost-eur raccolgono misure dichiarate prima del separatore --.

Il runner registra durata e codice di uscita, anche per test falliti. Restituisce 0 per verifica superata, 1 per verifica fallita, 2 per errore operativo. Interruzioni, errori di avvio e timeout non sono prove valide. Assegna un file nuovo a ogni prova. La dashboard separa modalità, team, setup, attività, task, protocollo, tool, comando e hash del prompt. Confronta versioni e snapshot con la prima serie osservata per data della prova. Esamina denominatori, differenze di ambiente e composizione del campione prima di attribuire miglioramenti al setup.

## Esplorare le versioni sulla mappa

- **Ecosistema** raggruppa le risorse intorno ai client. Apri una categoria per raggiungere le singole componenti.
- **Architettura** dispone le componenti per livelli, dall’alto verso il basso.
- **Dipendenze** mostra le relazioni da sinistra a destra. Passa sui nodi per evidenziare i vicini, oppure seleziona un nodo e attiva Focus collegamenti. Le linee e l’elenco Collegamenti mostrati aprono le prove.
- **Governance** confronta lo snapshot selezionato con il precedente. Gli indicatori si riferiscono agli elementi visibili. Apri l’elenco delle differenze per vedere anche le rimozioni. Un cambiamento di permessi suggerisce un riesame. Una modifica o un percorso segnalato richiedono verifica.

La cronologia è locale alla mappa e non modifica il report attivo nelle altre sezioni. Aggiungi uno o più AWDF precedenti dalla barra Cronologia. Verifica prima che appartengano allo stesso progetto e contesto. I controlli di integrità e compatibilità seguono le regole del confronto AI-SEF. Per incorporare la cronologia in un nuovo report HTML offline, conserva prima gli originali con nomi distinti e usa una opzione --history per file.

```powershell
node scripts/describe-skill.mts "D:/progetto" --history "D:/archivio/v1.awdf" --history "D:/archivio/v2.awdf"
```

L’HTML con cronologia contiene anche i report storici completi, inclusi percorsi ed estratti. Controlla cosa è autorizzato condividere. Il file AWDF corrente resta indipendente. Le versioni aggiunte dal browser non vengono salvate automaticamente.

In Governance usa **+ Review AI-SEF** per caricare il JSON di ispezione dello snapshot selezionato oppure un file di decisioni esplicite nel formato locale seguente. La nuova review sostituisce la precedente per quella versione. Le decisioni hanno priorità sui suggerimenti automatici. Usa fonti affidabili, perché le decisioni non sono firmate. Sostituisci gli identificativi con quelli del report, dello snapshot e della componente.

```json
{
  "format":"atlas-review",
  "report_id":"ID_REPORT",
  "snapshot_id":"ID_SNAPSHOT",
  "decisions":[{"id":"ID_COMPONENTE","status":"reference","reason":"Configurazione di riferimento approvata dal team"}]
}
```

Gli stati supportati sono confirmed, reference, changed, risk, violation e unknown. Conferma, riferimento e violazione richiedono sempre una decisione esplicita con motivazione. I controlli automatici non attestano la conformità di una configurazione.
