<p align="center"><a href="README.md" lang="it">Italiano</a> &nbsp;·&nbsp; <strong>English</strong></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/atlas-dark-en.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/atlas-light-en.svg">
  <img src="docs/assets/atlas-light-en.svg" alt="AI Setup Classifier · AWDF 2.0. Codex and Claude Code reach the same handbook through their respective instructions." width="1200">
</picture>

[![AWDF checks](https://github.com/Luca-it15/set-up_classification/actions/workflows/awdf.yml/badge.svg?branch=develop)](https://github.com/Luca-it15/set-up_classification/actions/workflows/awdf.yml) [![AWDF 2.0](https://img.shields.io/badge/AWDF-2.0-06756b)](specification/AWDF-SPECIFICATION.md) [![Node](https://img.shields.io/badge/node-22.20%20%7C%2024%2B-326d36)](package.json) [![MIT](https://img.shields.io/badge/license-MIT-366da5)](LICENSE)

<p align="center">
  <a href="https://rawcdn.githack.com/Luca-it15/set-up_classification/1ab96866ebc91bb5d4c62f1956e934dc711918db/docs/demo/spedizioni.html?lang=en"><strong>Open&nbsp;the&nbsp;demo ↗</strong></a> &nbsp; / &nbsp;
  <a href="#what-is-awdf"><strong>What&nbsp;is&nbsp;AWDF?</strong></a> &nbsp; / &nbsp;
  <a href="#getting-started"><strong>Run&nbsp;locally</strong></a> &nbsp; / &nbsp;
  <a href="#explore-the-map"><strong>Explore&nbsp;the&nbsp;map</strong></a> &nbsp; / &nbsp;
  <a href="#install-the-skill"><strong>Install&nbsp;the&nbsp;skill</strong></a> &nbsp; / &nbsp;
  <a href="#ai-sef"><strong>Compare&nbsp;versions</strong></a>
</p>

**AI Setup Classifier** shows which files configure Codex, Claude Code, and GitHub Copilot, which skills are available, and where instructions point to project documentation. In **Atlas**, select an arrow to see the file that supports the connection.

> **[Explore the interactive `spedizioni` demo ↗](https://rawcdn.githack.com/Luca-it15/set-up_classification/1ab96866ebc91bb5d4c62f1956e934dc711918db/docs/demo/spedizioni.html?lang=en)** · [Download the offline demo](https://github.com/Luca-it15/set-up_classification/raw/1ab96866ebc91bb5d4c62f1956e934dc711918db/docs/demo/spedizioni.zip) (ZIP)
>
> Try the four views and compare three versions of the sample project in your browser. If raw.githack.com shows a confirmation screen, select **Open the page**. For offline use, extract the ZIP and open `spedizioni.html`.

**Choose your language** in the top bar of Atlas or the generated HTML. Switch between Italian, English, Spanish, French, German and Portuguese without resetting the map. Evidence and file names retain their original wording.

Select **Minimap** to navigate, **Present** to hide controls, or **Export SVG view** to save the visible page. In **Governance**, select two consecutive snapshots by moving the slider to the newer one. Expand a count to see additions, removals and possible conflicts.

## What is AWDF?

**AWDF** (*AI Workspace Description Format*) is the versioned JSON format AI Setup Classifier uses to describe a project's AI setup. An `ai-setup.awdf` file records which folders were scanned, which components were found, and how they relate. Components include clients, instructions, skills, and resources. File paths, line numbers, and hashes let you trace available evidence to its source. The document also records the limits of the scan.

For example, if `AGENTS.md` directs a client to read `docs/guide.md`, the report can record the connection and the line that supports it. To verify that the client opened the guide during a task, you need [observed events](#recorder). Assessments and runs are stored in separate files linked to the corresponding setup version.

Import the AWDF file into Atlas to explore the setup or compare versions. Open `ai-setup.html` in a browser to view the interactive map offline.

[Sample report](examples/minimal.ai-setup.json) · [AWDF 2.0 specification](specification/AWDF-SPECIFICATION.md) · [JSON schema](schemas/awdf.schema.json)

## Getting started

Use **Node.js 22.20 or later in the 22.x series, or Node.js 24 or later**, with npm. From the classifier checkout, start the local app.

```sh
npm ci
npm start
```

Select **Load example** (**Carica esempio** in Italian) to explore the [included report](examples/codex-workspace.ai-setup.json) before scanning your own project.

<details>
<summary><strong>Generate the offline map from the terminal</strong></summary>

Replace `/workspace` with the project path. The scan starts in that folder. To use existing settings with an authorized scope, add `--settings "<file>"` to the first command.

```sh
node scripts/describe-skill.mts "/workspace"
node scripts/validate-awdf.mts "/workspace/ai-setup.awdf"
```

Open `ai-setup.html` directly in your browser. To keep a history, save a copy of the AWDF file before running the scan again.

</details>

| Output file | How to use it |
|:--|:--|
| `ai-setup.html` | Open the interactive map offline to read instructions and evidence. |
| `ai-setup.awdf` | Import the validated AWDF 2.0 description into Atlas and compare it with a previous version. |

> [!NOTE]
> Snapshots contain redacted excerpts, citations, and hashes. They exclude chat history. Review free text for local paths before sharing a report.

## Explore the map

**Why does the map link Codex to Copilot instructions?** Select the image to open the demo, choose **Dependencies**, and follow the arrows from Codex.

[![Open the interactive demo. Codex points to AGENTS.md, which refers to copilot-instructions.md. GitHub Copilot points directly to its own file.](docs/screenshots/atlas-dipendenze-en.png)](https://rawcdn.githack.com/Luca-it15/set-up_classification/1ab96866ebc91bb5d4c62f1956e934dc711918db/docs/demo/spedizioni.html?lang=en)

![Codex → AGENTS.md → copilot-instructions.md → handbook](docs/assets/trace-en.svg)

[Enlarge the image](docs/screenshots/atlas-dipendenze-en.png) · [View the file on GitHub](docs/demo/spedizioni.html)

<details>
<summary><strong>Follow the connection from Codex to copilot-instructions.md</strong></summary>

1. Follow the blue arrow from **Codex** to `AGENTS.md`.
2. Follow the orange arrow to `.github/copilot-instructions.md`. Line 7 of `AGENTS.md` explicitly directs the client to read that file.
3. Compare this with **GitHub Copilot**, which links directly to its own configuration file.

The map gives configuration and required reading distinct connection types. To verify that a client opened the file, check the [observed events](#recorder).

</details>

<details>
<summary><strong>See the Ecosystem overview for the same demo</strong></summary>

[![Ecosystem view with three AI clients and four resource categories. Grouped edges show the number of relationships.](docs/screenshots/atlas-ecosistema-en.png)](docs/screenshots/atlas-ecosistema-en.png)

</details>

| View | Question it answers |
|:--|:--|
| **Ecosystem** | Which clients and resource categories are present? |
| **Architecture** | How are files, skills, and collections distributed across clients? |
| **Dependencies** | Which instruction connects two items? |
| **Governance** | What changed since the previous snapshot? |

<details>
<summary><strong>Read arrows, counts, and filters</strong></summary>

The number on an arrow is the count of grouped relationships. Select it to read the individual evidence. Enable **Conditional compatibility** to include links that depend on the client's mode.

The four views are available in the app and the offline HTML report. You can collapse the filters, expand the map to full screen, and browse snapshots. [Guide to AI-SEF history and decisions (Italian)](docs/AI-SEF.md#esplorare-le-versioni-sulla-mappa).

The radial overview shows tools and categories with counts. Select a category in the sidebar, or choose **Explore category** from a node, to see its items. The detail view shows 12 items per page with search and pagination. **Focus connections** highlights the selected item's neighbors. Grouped links expose the original relationships and their evidence. The legend distinguishes configuration, availability, requirements, observed activity, and structural relationships.

Atlas uses React Flow 12.8.6 and ELK 0.10.0. Simple Icons 16.28.0 supplies the Anthropic and GitHub Copilot icons. The **Shown connections** list offers keyboard-accessible buttons that open the origin, identifier, source, citations, and available hashes. HTML and PNG exports include the complete setup regardless of the active map page.

</details>

<details>
<summary><strong>How the scanner recognizes clients, skills, and knowledge bases</strong></summary>

The scanner looks for configuration files and dedicated folders such as `.codex`, `.claude`, and `.copilot` within authorized roots, including empty dedicated folders. Generic folders such as `.github` or `.agents` cannot identify a client on their own. The details show the paths behind each match and distinguish folder presence, configuration, manual declarations, installation, and execution. The scan excludes `.tmp-evidence-checks` so test output stays outside the setup report. After a scanner update, regenerate `ai-setup.json` with `npm run describe:setup`.

The description includes `SKILL.md` definitions in authorized standard catalogs such as `.codex/skills`, `.agents/skills`, `.claude/skills`, and `.github/skills`, even when `AGENTS.md` does not reference them. It recognizes authorized home directories and catalogs in nested repositories identified by `.git`. Each skill keeps its path and client, including separate records for personal and project copies. Catalog presence indicates availability. Disabled skills remain in the inventory without an availability link. The scanner follows operational references to scripts and supporting files. External folders require separate authorization in settings.

Documentation collections referenced by applicable instructions appear as knowledge bases, with the path, source instruction, and client link. The report retains the entry points it reaches, such as an index, `AGENTS_WIKI.md`, or topic routing. It recognizes links in `Trigger / Required context` tables and Markdown paths with spaces encoded as `%20`. A `wiki` folder needs an operational reference to qualify, and an optional reference stays optional. Remote wikis, such as those in Teams, require a separate connection model. Regenerate an existing report from the authorized roots to apply updated detection rules.

In a root containing several projects, collections declared by instructions in nested projects keep their original scope. If those instructions do not apply to the current task, the report shows the resource as available with its original declaration.

A direct operational link to a collection index also represents the collection and preserves that index as an entry point. When a linked local contract identifies the collection root, such as `llm-wiki/AGENTS.md` alongside `llm-wiki/wiki/index.md`, the collection appears as `llm-wiki`. Skill support files such as `references`, `scripts`, `assets`, and `agents/openai.yaml` stay in the evidence for that skill. External resources referenced by a skill keep their own identity.

The map groups collections under **Knowledge base**. Their indexes and documents are available in the report and through the collection's entry points. A single document needs additional evidence to qualify as a knowledge base.

</details>

## Install the skill

Choose a client to install [awdf-describe](skills/awdf-describe/README.md). Setup also prepares dependencies. The skill saves both output files in the first folder you select.

<details>
<summary><strong>Codex</strong></summary>

From the classifier checkout, install the skill for your user account.

```sh
npm run setup -- codex --scope=user --skill=awdf-describe
```

Reopen Codex in the project you want to scan. Ask it to use `awdf-describe` and choose the folders. The skill includes `~/.codex` when present.

</details>

<details>
<summary><strong>Claude Code</strong></summary>

From the classifier checkout, install the skill for your user account.

```sh
npm run setup -- claude_code --scope=user --skill=awdf-describe
```

Reopen Claude Code in the project you want to scan. Ask it to use `awdf-describe` and choose the folders. The skill includes `~/.claude` when present.

</details>

<details>
<summary><strong>GitHub Copilot CLI</strong></summary>

From the classifier checkout, install the skill for your user account.

```sh
npm run setup -- github_copilot --scope=user --skill=awdf-describe
```

Reopen GitHub Copilot CLI in the project you want to scan. Ask it to use `awdf-describe` and choose the folders. The skill includes `~/.copilot` when present.

</details>

**Example prompt**

```text
Use awdf-describe to describe this project's AI setup.
Show me which instructions the clients share and which files they come from.
```

[Installation guide (Italian)](docs/INSTALLATION.md) · [All skills](skills/README.md)

## AI-SEF

Use [AI-SEF](https://github.com/Luca-it15/ai-sef) to review team changes using the snapshots of individual projects.

1. **Compare** two snapshots of the same setup in the full app's **AI-SEF** tab.
2. **Classify** changes across the ten AI-SEF dimensions using [team context (Italian)](docs/AI-SEF.md#materialità-e-dashboard).
3. **Review** the results in **Organization** by importing inspections and [effectiveness benchmarks (Italian)](docs/AI-SEF.md#misurare-lefficacia).

After `npm ci`, run an inspection on the included report.

```sh
npm run ai-sef:inspect -- examples/codex-workspace.ai-setup.json
```

<details>
<summary><strong>Install ai-sef-inspect and export a Setup Review</strong></summary>

In the full Atlas app, import the current report (`.awdf` or `.json`), open **AI-SEF**, and optionally select a previous report. Review the changes and paths, then export JSON or enter the Setup ID to download a Markdown note. The standalone HTML viewer shows the setup description.

```powershell
npm run skill:install -- codex --scope=project --skill=ai-sef-inspect
npm run ai-sef:inspect -- ai-setup.awdf --previous precedente.awdf
```

Use the context template to classify changes across the ten dimensions. In **Organization**, import multiple inspections and `ai-sef:benchmark` results to compare versions by team. You can also install the skill with `npm run ai-sef:copilot -- --scope=project` or `npm run ai-sef:claude -- --scope=project`.

[Guide to recording, dashboards, and benchmarks (Italian)](docs/AI-SEF.md) · [AI-SEF](https://github.com/Luca-it15/ai-sef)

</details>

## Architecture and development

```mermaid
flowchart LR
  A[Workspace] --> B[AI Setup Classifier]
  B --> C[AWDF 2.0]
  C --> D[Atlas · HTML]
  C --> E[AI-SEF]
  F[Observed runs] --> G[Benchmark]
  G --> H[Organization]
  E --> H
```

[Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md) · [Contribute](CONTRIBUTING.md) · [Security](SECURITY.md) · [Release](https://github.com/Luca-it15/set-up_classification/releases)

Run `npm run demo` to rebuild the three synthetic snapshots in `dist-demo`. The output is a standalone HTML file and the latest AWDF report.

## Technical guide

<details>
<summary><strong>Core skills and installation</strong></summary>

The installers include `awdf-describe`, `awdf-assess`, and `awdf-prompt-evaluate` by default.

```powershell
npm run skill:install:codex -- --scope=user
npm run skill:install:claude_code -- --scope=project
npm run skill:install:github_copilot -- --scope=project
npm run skill:install:all -- --scope=project --workspace="D:/projects/my-project"
```

Add `--dry-run` to preview destinations. Installed skills record absolute paths to the runtime scripts and can be used from another workspace. Keep this checkout and `node_modules` available, and rerun the installer if you move the runtime. The installer refuses destinations with unmanaged skills before copying files. Rerun the same command to refresh managed copies. [Skills README](skills/README.md).

- [awdf-describe](skills/awdf-describe/SKILL.md) creates the AWDF 2.0 description and offline HTML map.
- [awdf-assess](skills/awdf-assess/SKILL.md) collects the objective, task, path, and tool. It evaluates each criterion using exact citations and produces a draft. Run `node scripts/assess-setup.mts ai-setup.awdf draft.json setup-evaluation.json` to validate it and compute scores. Use separate files for each tool.
- [awdf-prompt-evaluate](skills/awdf-prompt-evaluate/SKILL.md) executes a prompt within the current session's permissions and documents observed events. The app does not open a new AI session.

</details>

<details>
<summary><strong>Reference app, keyboard navigation, settings, and export</strong></summary>

Separate views cover the map, description, checklist, assessment, static simulation, and observed runs. Clear search with ×. Map filters persist as you switch views. Instruction, criterion, and evidence lists show 12 items per page. Use the arrow keys, Home, and End to switch views.

Closing settings without saving keeps the draft for the current session. Saving checks absolute paths and displays errors near the affected fields. When local loading fails you can retry or import JSON. A rejected import leaves the previous result available.

The radial map centers the primary tool and uses ELK for expanded details. Search, filters, keyboard navigation, palettes, and the evidence panel work across the map. Relationships keep their original IDs even when grouped. Import descriptions, assessments, and runs using the same button. The app checks report, snapshot, tool, and task associations before accepting an import.

Offline HTML and PNG exports include the full registry. Structured paths are opt-in, and free text can still contain paths. Oversized exports fail with a message. The app keeps static simulation and observed runs in separate views and launches local scans on request.

</details>

<details>
<summary><strong>Assessment criteria, scoring, and coverage</strong></summary>

The four dimensions are clarity, consistency, applicability, and verifiability. Allowed scores are 0, 25, 50, 75, and 100. Arithmetic means weight criteria equally. Unknown criteria reduce coverage without receiving a zero. The total requires at least 70% coverage and one scored criterion per dimension. Low scores require advice and a verifiable completion criterion.

The catalog distinguishes project recommendations from client requirements and identifies official OpenAI, Anthropic, and GitHub sources separately from community sources. Export a candidate with `npm run catalog:candidate -- candidato.json`. After reviewing its sources, set a new version and `update_status: sources_reviewed`, then run `npm run catalog:adopt -- candidato.json`. Saved catalog versions are immutable. The app can still recalculate assessments that used earlier versions.

</details>

### Recorder

Prepare the recorder separately with `npm run recorder:prepare -- codex /workspace`, using `claude_code` or `github_copilot` as needed. It preserves existing hooks and creates backups when it changes the configuration. Restart the client and verify support, trust settings, and real events. The setup preserves the client's permission policy.

The skill prepares context with the real session ID and client version, starts with `prompt:run begin`, runs the task, and switches to the `evaluation` phase. Stop or agentStop finalizes the run after the response. Manual finalization without a terminal event produces a partial run. A missing event cannot establish a violation, and an observed read only establishes that the client read the source. Semantic reviews require citations and affirmative event evidence. The recorder assigns no score to the output.

### Verification

`npm run typecheck` checks the TypeScript sources. `npm test` runs type checking, the model, scope, isolation, hash, citation, condition, scoring, recorder, concurrency, interruption, redaction, export, and server tests, then builds the app. `npm run test:server` separately covers serving `dist`, local APIs, path protection, development mode, and stopping startup when the build fails. `npm run test:ui` requires Playwright. Set `AWDF_NODE_MODULES` to use an existing installation. UI tests cover the map, ELK, keyboard navigation, imports, and mobile layouts.

Adapter tests use fixtures. Verifying actual client behavior requires each client to be installed and running in a session with authorized hooks.

Regenerate AWDF 1.x and older reports with `awdf-describe` to use them with the current app.

[Format specification](specification/AWDF-SPECIFICATION.md) · [Architecture (Italian)](docs/ARCHITETTURA-E-MIGLIORAMENTI.md) · [Client rules](specification/AI-TOOL-RULES.md)

[↑ Back to getting started](#getting-started) · [MIT License](LICENSE)
