<p align="center"><strong>Italiano</strong> &nbsp;·&nbsp; <a href="README.en.md" lang="en">English</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/atlas-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/atlas-light.svg">
  <img src="docs/assets/atlas-light.svg" alt="AI Setup Classifier · AWDF 2.0. Codex e Claude Code raggiungono lo stesso manuale attraverso le rispettive istruzioni." width="1200">
</picture>

[![AWDF checks](https://github.com/Luca-it15/set-up_classification/actions/workflows/awdf.yml/badge.svg?branch=develop)](https://github.com/Luca-it15/set-up_classification/actions/workflows/awdf.yml) [![AWDF 2.0](https://img.shields.io/badge/AWDF-2.0-06756b)](specification/AWDF-SPECIFICATION.md) [![Node](https://img.shields.io/badge/node-22.20%20%7C%2024%2B-326d36)](package.json) [![MIT](https://img.shields.io/badge/license-MIT-366da5)](LICENSE)

<p align="center">
  <a href="https://rawcdn.githack.com/Luca-it15/set-up_classification/1ab96866ebc91bb5d4c62f1956e934dc711918db/docs/demo/spedizioni.html?lang=it"><strong>Apri&nbsp;la&nbsp;demo ↗</strong></a> &nbsp; / &nbsp;
  <a href="#cosè-awdf"><strong>Cos’è&nbsp;AWDF</strong></a> &nbsp; / &nbsp;
  <a href="#primi-passi"><strong>Avvio&nbsp;locale</strong></a> &nbsp; / &nbsp;
  <a href="#esplorare-la-mappa"><strong>Esplora&nbsp;la&nbsp;mappa</strong></a> &nbsp; / &nbsp;
  <a href="#installare-la-skill"><strong>Installa&nbsp;la&nbsp;skill</strong></a> &nbsp; / &nbsp;
  <a href="#ai-sef"><strong>Confronta&nbsp;versioni</strong></a>
</p>

**AI Setup Classifier** mostra quali file configurano Codex, Claude Code e GitHub Copilot, quali skill sono disponibili e dove le istruzioni rimandano alla documentazione del progetto. In **Atlas** puoi selezionare una freccia e risalire al file che la giustifica.

> **[Esplora la demo interattiva di `spedizioni` ↗](https://rawcdn.githack.com/Luca-it15/set-up_classification/1ab96866ebc91bb5d4c62f1956e934dc711918db/docs/demo/spedizioni.html?lang=it)** · [Scarica la demo offline](https://github.com/Luca-it15/set-up_classification/raw/1ab96866ebc91bb5d4c62f1956e934dc711918db/docs/demo/spedizioni.zip) (ZIP)
>
> Prova le quattro viste e confronta tre versioni del progetto di esempio, senza installare nulla. Se raw.githack.com mostra una schermata di conferma, seleziona **Open the page**. Per usare la copia offline, estrai lo ZIP e apri `spedizioni.html` nel browser.

**Scegli la lingua** nella barra superiore di Atlas o dell’HTML generato. Puoi passare tra italiano, inglese, spagnolo, francese, tedesco e portoghese mantenendo la selezione. Le prove e i nomi dei file restano nella lingua originale.

Usa **Minimappa** per orientarti, **Presentazione** per nascondere i controlli ed **Esporta vista SVG** per salvare la pagina visibile. In **Governance** sposta il cursore su uno snapshot per confrontarlo con il precedente. Apri un conteggio per vedere aggiunte, rimozioni e possibili conflitti.

## Cos’è AWDF

**AWDF** (*AI Workspace Description Format*) è il formato JSON versionato con cui AI Setup Classifier descrive il setup AI di un progetto. Un file `ai-setup.awdf` registra quali cartelle sono state analizzate, quali componenti sono state rilevate (client, istruzioni, skill e risorse) e quali relazioni le collegano. Le prove disponibili, come percorsi, righe e hash, permettono di risalire alle fonti. Il documento indica anche i limiti della scansione.

Per esempio, se `AGENTS.md` chiede di consultare `docs/guida.md`, il report può registrare quel collegamento e la riga che lo giustifica. Per sapere se il client ha consultato la guida durante un task, servono [eventi osservati](#recorder). Valutazioni ed esecuzioni hanno file separati, collegati alla versione del setup che descrivono.

Puoi importare il file AWDF in Atlas per esplorare il setup o confrontare due versioni. Il file `ai-setup.html` è la mappa interattiva che puoi aprire offline nel browser.

[Esempio di report](examples/minimal.ai-setup.json) · [Specifica AWDF 2.0](specification/AWDF-SPECIFICATION.md) · [Schema JSON](schemas/awdf.schema.json)

## Primi passi

Usa **Node.js 22 dalla versione 22.20 oppure Node.js 24 o superiore**, con npm. Dal terminale, nella cartella del classificatore, avvia l’app locale.

```sh
npm ci
npm start
```

Scegli **Carica esempio** per esplorare il [report incluso](examples/codex-workspace.ai-setup.json) prima di analizzare un tuo progetto.

<details>
<summary><strong>Preferisci il terminale? Genera la mappa offline</strong></summary>

Sostituisci `/workspace` con il percorso del progetto. La scansione parte dalla cartella indicata. Per usare impostazioni esistenti con uno scope autorizzato aggiungi `--settings "<file>"` al primo comando.

```sh
node scripts/describe-skill.mts "/workspace"
node scripts/validate-awdf.mts "/workspace/ai-setup.awdf"
```

Apri `ai-setup.html` direttamente nel browser. Per conservare la cronologia, archivia una copia del file AWDF prima di ripetere la scansione.

</details>

| File generato | Come usarlo |
|:--|:--|
| `ai-setup.html` | Apri la mappa interattiva offline e consulta istruzioni e prove. |
| `ai-setup.awdf` | Importa la descrizione validata AWDF 2.0 in Atlas e confrontala con una versione precedente. |

> [!NOTE]
> Gli snapshot includono estratti con dati oscurati, citazioni e hash. La cronologia delle chat è esclusa. Prima di condividere un report controlla anche il testo libero, che può contenere percorsi locali.

## Esplorare la mappa

**Perché la mappa collega Codex alle istruzioni di Copilot?** Seleziona l’immagine per aprire la demo, poi scegli **Dipendenze** e segui le frecce a partire da Codex.

[![Apri la demo interattiva. Codex punta ad AGENTS.md, che rimanda a copilot-instructions.md. GitHub Copilot punta direttamente al proprio file.](docs/screenshots/atlas-dipendenze.png)](https://rawcdn.githack.com/Luca-it15/set-up_classification/1ab96866ebc91bb5d4c62f1956e934dc711918db/docs/demo/spedizioni.html?lang=it)

![Codex → AGENTS.md → copilot-instructions.md → handbook](docs/assets/trace-it.svg)

[Ingrandisci l’immagine](docs/screenshots/atlas-dipendenze.png) · [Vedi il file su GitHub](docs/demo/spedizioni.html)

<details>
<summary><strong>Segui il percorso da Codex a copilot-instructions.md</strong></summary>

1. Nella demo segui la freccia blu da **Codex** ad `AGENTS.md`.
2. Segui la freccia arancione fino a `.github/copilot-instructions.md`. In `AGENTS.md` la riga 7 chiede esplicitamente di leggere quel file.
3. Confronta il percorso con quello di **GitHub Copilot**, collegato direttamente al proprio file di configurazione.

La mappa distingue la configurazione dalla lettura prescritta. Per verificare se il client ha effettivamente aperto il file servono [eventi osservati](#recorder).

</details>

<details>
<summary><strong>Apri la panoramica Ecosistema della stessa demo</strong></summary>

[![Vista Ecosistema con tre client AI e quattro categorie di risorse. Le linee raggruppate riportano il numero di relazioni.](docs/screenshots/atlas-ecosistema.png)](docs/screenshots/atlas-ecosistema.png)

</details>

| Vista | Domanda a cui risponde |
|:--|:--|
| **Ecosistema** | Quali client e categorie di risorse ci sono nel progetto? |
| **Architettura** | Come si distribuiscono file, skill e raccolte tra i client? |
| **Dipendenze** | Quale istruzione collega due elementi? |
| **Governance** | Cosa è cambiato rispetto allo snapshot precedente? |

<details>
<summary><strong>Come leggere frecce, numeri e filtri</strong></summary>

Il numero su una freccia indica quante relazioni sono raggruppate. Selezionala per leggere le singole prove. Attiva **Compatibilità condizionali** per includere i legami che dipendono dalla modalità del client.

Le viste Ecosistema, Architettura, Dipendenze e Governance sono disponibili nell’app e nel report HTML offline. Puoi comprimere i filtri, espandere la mappa a schermo intero e scorrere gli snapshot. [Guida a cronologia e decisioni AI-SEF](docs/AI-SEF.md#esplorare-le-versioni-sulla-mappa).

La panoramica radiale mostra tool e categorie con conteggi. Seleziona una categoria nella barra laterale (oppure un nodo e **Esplora categoria**) per aprire gli elementi. La vista di dettaglio mostra 12 elementi per pagina: ricerca e frecce permettono di raggiungere tutto il catalogo senza sovraccaricare il grafico. **Focus collegamenti** evidenzia il vicinato dell’elemento selezionato. Selezionando una linea raggruppata puoi consultare tutte le relazioni originali e le loro prove. La legenda distingue configurazione, disponibilità, prescrizione, osservazione e struttura.

Le interazioni sono implementate con React Flow 12.8.6 ed ELK 0.10.0; Simple Icons 16.28.0 identifica Anthropic e GitHub Copilot. I colori delle categorie distinguono icone, bordi e conteggi su superfici neutre. I collegamenti hanno tratti più spessi e un’area cliccabile ampia. **Collegamenti mostrati** elenca anche pulsanti accessibili da tastiera: la selezione apre origine, identificatore, fonte, citazioni e hash disponibili. HTML e PNG continuano a esportare il setup completo, indipendentemente dalla pagina della mappa.

</details>

<details>
<summary><strong>Come vengono riconosciuti client, skill e knowledge base</strong></summary>

Il riconoscimento dei tool considera file/configurazioni e cartelle dedicate `.codex`, `.claude`, `.copilot`, anche vuote, esclusivamente nelle radici autorizzate. Un generico `.github` o `.agents` non identifica un client. I dettagli mostrano i percorsi che motivano il riconoscimento: cartella presente, configurazione e dichiarazione manuale rimangono distinte da installazione ed esecuzione. Le cartelle temporanee `.tmp-evidence-checks` sono escluse per evitare di classificare i setup generati dai test. Dopo un aggiornamento dello scanner rigenera `ai-setup.json` con `npm run describe:setup`.

La descrizione include le definizioni `SKILL.md` presenti nei cataloghi standard autorizzati (`.codex/skills`, `.agents/skills`, `.claude/skills`, `.github/skills`), anche senza riferimenti in `AGENTS.md`. Riconosce sia le home autorizzate `.codex`, `.agents` e `.claude`, sia i cataloghi dei repository figli identificati tramite `.git`. Ogni skill conserva percorso e tool di riferimento; una copia personale e una di progetto restano elementi distinti. La presenza nel catalogo indica disponibilità, non esecuzione. Le skill disabilitate rimangono nell’inventario senza collegamento di disponibilità. Gli script e gli altri file di supporto vengono letti solo se raggiunti da riferimenti operativi; esempi, cache di plugin non collegate e file `SKILL.md` generici non vengono promossi automaticamente. Le cartelle esterne alle radici autorizzate richiedono un’autorizzazione separata nei settings.

Le raccolte documentali consultate tramite istruzioni applicabili vengono rappresentate come knowledge base, con percorso, fonte della prescrizione e collegamento al client. Il report conserva i punti di consultazione raggiunti (indice, `AGENTS_WIKI.md`, routing dei topic) e il relativo meccanismo. Riconosce anche i link nelle tabelle `Trigger / Required context` e i percorsi Markdown con spazi codificati come `%20`. Una cartella chiamata `wiki` senza riferimenti operativi non basta; una consultazione facoltativa non diventa obbligatoria. Le wiki remote, ad esempio in Teams, richiedono un modello di connessione distinto e non vengono interrogate dallo scanner statico. Per applicare queste regole a un report già esportato occorre rigenerarlo dalle radici autorizzate.

Quando la radice autorizzata contiene più progetti, le raccolte dichiarate nelle istruzioni dei progetti figli conservano il proprio scope. Se quelle istruzioni non sono applicabili al task corrente, la risorsa appare come disponibile con la dichiarazione originale, senza introdurre un contratto o un obbligo globale.

Il collegamento operativo diretto all’indice di una raccolta ne rappresenta anche l’elemento knowledge base, conservando l’indice come punto di consultazione. Se un contratto locale collegato identifica la radice della raccolta, ad esempio `llm-wiki/AGENTS.md` con `llm-wiki/wiki/index.md`, l’elemento è `llm-wiki`. I file interni di supporto delle skill, come `references`, `scripts`, `assets` e `agents/openai.yaml`, appartengono alla skill: restano nelle prove raccolte ma non diventano elementi autonomi della mappa. Le risorse esterne richiamate dalla skill mantengono la propria identità.

La mappa mostra le raccolte nella categoria Knowledge base, senza una categoria Documentazione separata. Indici e documenti della raccolta restano nel report e tra i punti di consultazione; non aggiungono elementi alla mappa. Un documento singolo non diventa automaticamente una knowledge base.

</details>

## Installare la skill

Scegli il client per installare solo [awdf-describe](skills/awdf-describe/README.md). Il comando di setup prepara anche le dipendenze. I due file vengono salvati nella prima cartella scelta.

<details>
<summary><strong>Codex</strong></summary>

Dalla cartella del classificatore, installa la skill per il tuo utente.

```sh
npm run setup -- codex --scope=user --skill=awdf-describe
```

Riapri Codex nel progetto da analizzare. Chiedi di usare `awdf-describe` e scegli le cartelle. La skill include anche `~/.codex` se presente.

</details>

<details>
<summary><strong>Claude Code</strong></summary>

Dalla cartella del classificatore, installa la skill per il tuo utente.

```sh
npm run setup -- claude_code --scope=user --skill=awdf-describe
```

Riapri Claude Code nel progetto da analizzare. Chiedi di usare `awdf-describe` e scegli le cartelle. La skill include anche `~/.claude` se presente.

</details>

<details>
<summary><strong>GitHub Copilot CLI</strong></summary>

Dalla cartella del classificatore, installa la skill per il tuo utente.

```sh
npm run setup -- github_copilot --scope=user --skill=awdf-describe
```

Riapri GitHub Copilot CLI nel progetto da analizzare. Chiedi di usare `awdf-describe` e scegli le cartelle. La skill include anche `~/.copilot` se presente.

</details>

**Prompt da provare**

```text
Usa awdf-describe per descrivere il setup AI di questo progetto.
Mostrami quali istruzioni sono condivise tra i client e da quali file provengono.
```

[Guida di installazione](docs/INSTALLATION.md) · [Tutte le skill](skills/README.md)

## AI-SEF

Con [AI-SEF](https://github.com/Luca-it15/ai-sef) puoi passare dalla mappa di un singolo progetto alla revisione delle modifiche di un team.

1. **Confronta** due snapshot della stessa istanza nella scheda **AI-SEF** dell’app completa.
2. **Classifica** le modifiche sulle dieci dimensioni AI-SEF con il [contesto del team](docs/AI-SEF.md#materialità-e-dashboard).
3. **Verifica** i risultati nella scheda **Organizzazione** importando ispezioni e [benchmark di efficacia](docs/AI-SEF.md#misurare-lefficacia).

Per provare una prima ispezione sul report incluso, esegui questo comando dopo `npm ci`.

```sh
npm run ai-sef:inspect -- examples/codex-workspace.ai-setup.json
```

<details>
<summary><strong>Installa ai-sef-inspect ed esporta una Setup Review</strong></summary>

In Atlas importa il report corrente (.awdf o .json), apri **AI-SEF** e scegli un eventuale report precedente. Controlla differenze e percorsi, poi esporta il JSON o inserisci il Setup ID per scaricare la nota Markdown. La scheda è disponibile nell’app completa. Il visualizzatore HTML autonomo rimane descrittivo.

```powershell
npm run skill:install -- codex --scope=project --skill=ai-sef-inspect
npm run ai-sef:inspect -- ai-setup.awdf --previous precedente.awdf
```

Usa il modello di contesto per classificare le modifiche sulle dieci dimensioni AI-SEF. Nella scheda **Organizzazione** importa più ispezioni e i risultati di `ai-sef:benchmark` per confrontare versioni per team. La skill si installa anche con `npm run ai-sef:copilot -- --scope=project` e `npm run ai-sef:claude -- --scope=project`.

[Guida alla registrazione, alla dashboard e ai benchmark](docs/AI-SEF.md) · [AI-SEF](https://github.com/Luca-it15/ai-sef)

</details>

## Architettura e sviluppo

```mermaid
flowchart LR
  A[Workspace] --> B[AI Setup Classifier]
  B --> C[AWDF 2.0]
  C --> D[Atlas · HTML]
  C --> E[AI-SEF]
  F[Esecuzioni osservate] --> G[Benchmark]
  G --> H[Organizzazione]
  E --> H
```

[Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md) · [Contribuisci](CONTRIBUTING.md) · [Sicurezza](SECURITY.md) · [Release](https://github.com/Luca-it15/set-up_classification/releases)

Usa `npm run demo` per ricostruire i tre snapshot sintetici. In `dist-demo` trovi il visualizzatore HTML autonomo e il report AWDF più recente.

## Guida tecnica

<details>
<summary><strong>Skill di base · installazione e utilizzo</strong></summary>

Gli installer distribuiscono per impostazione predefinita `awdf-describe`, `awdf-assess` e `awdf-prompt-evaluate`.

```powershell
npm run skill:install:codex -- --scope=user
npm run skill:install:claude_code -- --scope=project
npm run skill:install:github_copilot -- --scope=project
npm run skill:install:all -- --scope=project --workspace="D:/progetti/mio-progetto"
```

Per vedere le destinazioni aggiungi `--dry-run`. Le copie installate registrano il percorso assoluto degli script del runtime e funzionano anche da un workspace esterno; mantenere questo checkout e `node_modules` disponibili. Se sposti il runtime, ripeti l’installazione. Una destinazione con skill estranee viene rifiutata prima di copiare qualsiasi file. Le copie gestite dall’installer possono essere aggiornate ripetendo il comando. Dettagli nel [README delle skill](skills/README.md).

- [awdf-describe](skills/awdf-describe/SKILL.md) produce la descrizione AWDF 2.0 e la mappa HTML offline.
- [awdf-assess](skills/awdf-assess/SKILL.md): raccoglie obiettivo, task, percorso e tool, giudica ogni criterio con citazioni esatte e produce un draft. `node scripts/assess-setup.mts ai-setup.awdf draft.json setup-evaluation.json` valida e calcola i risultati. Per più tool produrre file separati.
- [awdf-prompt-evaluate](skills/awdf-prompt-evaluate/SKILL.md): esegue il prompt nella sessione corrente, mantenendone i permessi, e documenta gli eventi osservati. Non avvia sessioni AI dall'app.

</details>

<details>
<summary><strong>App di riferimento · tastiera, impostazioni ed export</strong></summary>

Le sezioni separano mappa, descrizione, checklist, valutazione, simulazione statica ed esecuzioni osservate. La ricerca si può azzerare con ×; i filtri della mappa restano attivi cambiando sezione. Le liste di istruzioni, criteri e prove mostrano dodici elementi per pagina. Le frecce della tastiera, Home ed End permettono di cambiare sezione.

Le impostazioni si possono chiudere senza salvare: la bozza resta disponibile nella sessione. Il salvataggio controlla i percorsi assoluti e mostra gli errori vicino al campo. Se il caricamento locale fallisce, puoi riprovare o importare un JSON; un’importazione rifiutata conserva il risultato precedente.

Panoramica radiale con tool principale al centro, espansione dei dettagli con ELK, ricerca, filtri, tastiera, palette e pannello prove. Le relazioni distinguono structural/configured/available/contractual/observed e conservano gli ID originali anche nei gruppi. Importare descrizioni, valutazioni ed esecuzioni dallo stesso pulsante; associazioni con report, snapshot, tool o task incompatibili vengono rifiutate senza sostituire il risultato accettato.

HTML offline e PNG includono il registro completo. I percorsi strutturati sono opt-in; il testo libero può contenere percorsi. Esportazioni troppo grandi falliscono esplicitamente. La simulazione statica rimane distinta dalle esecuzioni osservate. L’app avvia solo la scansione locale esplicita; non avvia sessioni AI.

</details>

<details>
<summary><strong>Valutazione · criteri, punteggi e copertura</strong></summary>

Quattro dimensioni: chiarezza, coerenza, applicabilità e verificabilità. Livelli ammessi 0/25/50/75/100, medie aritmetiche con pesi uguali. Gli sconosciuti diminuiscono la copertura; non sono voti zero. Il totale richiede copertura almeno 70% e un criterio valutato in ogni dimensione. Un giudizio basso richiede un consiglio e un criterio di completamento verificabile.

Il catalogo distingue raccomandazioni del progetto e requisiti dei client, con fonti ufficiali OpenAI, Anthropic, GitHub e fonti community separate. Non è una certificazione dei fornitori. `npm run catalog:candidate -- candidato.json` esporta una versione da revisionare. Dopo la revisione delle fonti, impostare una nuova versione e `update_status: sources_reviewed`, quindi `npm run catalog:adopt -- candidato.json`. Le versioni salvate sono immutabili; l'app conserva e ricalcola le valutazioni delle versioni precedenti.

</details>

### Recorder

Preparazione separata: `npm run recorder:prepare -- codex /workspace` (oppure `claude_code`, `github_copilot`). Mantiene gli hook preesistenti e crea backup quando modifica la configurazione. Riavviare il client e verificare supporto, trust ed eventi reali. Non cambia le permission policy.

La skill prepara il contesto con session ID e versione reali, avvia `prompt:run begin`, esegue il task e passa alla fase `evaluation`. Stop/agentStop finalizza dopo la risposta. Una finalizzazione manuale senza evento terminale produce stato parziale. L'assenza di eventi non dimostra violazioni; una lettura osservata non prova uso corretto del contenuto. Le review semantiche richiedono citazioni ed eventi positivi. Non viene assegnato un voto all'output.

### Verifica

`npm run typecheck` controlla i sorgenti TypeScript. `npm test` esegue il controllo dei tipi, i test del modello, scope, isolamento, hash, citazioni, condizioni, scoring, recorder, concorrenza, interruzioni, redazione, export e server e poi la build. `npm run test:server` verifica separatamente il servizio di `dist`, le API locali, la protezione dei percorsi, la modalità sviluppo e il blocco dell’avvio se la build fallisce. `npm run test:ui` richiede Playwright (`AWDF_NODE_MODULES` può indicare il runtime disponibile) e verifica mappa, ELK, tastiera, importazioni e mobile.

I test degli adattatori usano fixture dichiarate, non prove di esecuzione reale dei client. La verifica reale richiede ogni client installato e una sessione con hook autorizzati. Nessuna traccia sintetica viene presentata come runtime reale.

AWDF 1.x e report storici vengono rifiutati: rigenerare con `awdf-describe`. Non sono disponibili conversioni, vecchi alias, scoring 0–5 o orchestrazioni analisti/reviewer.

Riferimenti: [formato](specification/AWDF-SPECIFICATION.md), [architettura](docs/ARCHITETTURA-E-MIGLIORAMENTI.md), [regole dei tool](specification/AI-TOOL-RULES.md).

[↑ Torna ai primi passi](#primi-passi) · [Licenza MIT](LICENSE)
