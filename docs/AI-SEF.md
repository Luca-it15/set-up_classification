# Preparare una Setup Review con Atlas

Atlas prepara una fonte tecnica per Q1 (accuratezza del manifest) e Q2 (modifiche potenzialmente materiali) della [Setup Review AI-SEF](https://github.com/Luca-it15/ai-sef/blob/main/ai-sef-setup-review/SKILL.md). Il formato AWDF rimane indipendente. Il registro e la skill di review si installano dal progetto AI-SEF.

## Prova locale

```powershell
node scripts/ai-sef-inspect.mjs examples/codex-workspace.ai-setup.json
```

Per una prima osservazione ometti `--previous`. Conserva gli originali AWDF in un archivio autorizzato prima di rigenerarli. Il JSON di ispezione non sostituisce un originale per il confronto successivo. Scegli esplicitamente le versioni della stessa istanza (team, famiglia di task, configurazione e intervallo). Nomi e radici relative uguali possono identificare progetti diversi.

```powershell
node scripts/ai-sef-inspect.mjs ai-setup.awdf --previous precedente.awdf --policy regole.json
```

Esempio di regole facoltative con percorsi esatti, rispettando maiuscole e separatori del report.

```json
{"required":["AGENTS.md"],"forbidden":[".codex/legacy.toml"]}
```

La presenza di un percorso nell’inventario o nei file acquisiti è un indizio. Un elemento obbligatorio assente o uno vietato rilevato richiede approfondimento. Non vengono dedotti permessi effettivi. Le regole sono controlli locali scelti dal team.

## Registrazione esplicita

Verifica che il registro possa contenere nomi, percorsi, identificativi e hash. L’ispezione esclude gli estratti delle istruzioni. Per registrare una fonte usa un registro già inizializzato e il Setup ID confermato.

```powershell
node scripts/ai-sef-inspect.mjs ai-setup.awdf --previous precedente.awdf --wiki-root ./ai-sef-wiki --setup-id TEAM-BUGFIX
```

Il comando crea una coppia di file collegati in `raw/sources/` e `wiki/sources/`, senza sovrascrivere fonti esistenti. Il nome include un prefisso del digest SHA-256 del JSON. Lo snapshot è referenziato tramite ID. Il comando non copia il report integrale e non modifica manifest, log, indici o decisioni.

Passa la nota alla skill `ai-sef-setup-review`. Collega la nota alla review e all’indice delle fonti, aggiorna il log ed esegui `sync-index` e `lint` con la CLI del registro. La skill facoltativa `ai-sef-inspect` guida questi passaggi. Se hai solo Atlas puoi esportare i file a mano e collegarli secondo le regole del tuo registro.

## Interpretazione

- I canali, le skill, i connettori, le istruzioni e le raccolte alimentano rispettivamente channels, skills, connectors, instructions e knowledge_sources. Configurazioni e risorse di supporto restano separate.
- La CLI e Atlas validano entrambi i documenti e l’integrità degli snapshot. Il confronto richiede stesso nome del workspace, radici, esclusioni, livello e percorso del task. Il report precedente non può essere successivo al corrente.
- La chiave di confronto combina tipo, percorso e nome. Spostamenti e rinomine appaiono come rimozione e aggiunta. Cambiamenti di stato, sottotipo, applicabilità delle istruzioni e hash acquisiti possono produrre modifiche. I file troncati e la redazione limitano la copertura. Verifica a parte relazioni, policy esterne e condizioni operative.
- `changes: null` indica la prima osservazione. Un elenco vuoto riguarda solo gli elementi confrontati. La review conferma materialità, rischio, autonomia, controlli, versione, benefici e costi. Nessun punteggio automatico di efficacia o valutazione individuale.
