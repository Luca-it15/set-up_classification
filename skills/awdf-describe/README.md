# awdf-describe

Dal checkout AWDF, con Node.js 22.20+ della serie 22 oppure Node.js 24+:

```powershell
npm run setup -- codex --scope=user --skill=awdf-describe
```

Il comando prepara le dipendenze del checkout e installa la sola skill di descrizione. Per Claude Code o Copilot CLI, sostituisci `codex` con `claude_code` o `github_copilot`.

Apri il progetto nel client e invoca `$awdf-describe`. La skill ti chiede quali cartelle analizzare. Aggiunge la configurazione personale del client da cui la lanci, se presente (`~/.codex`, `~/.claude` o `~/.copilot`). Nella prima cartella scelta troverai:

- `ai-setup.awdf` con la descrizione AWDF 2.0 validata.
- `ai-setup.html` con mappa interattiva, istruzioni e prove. Aprilo direttamente nel browser, anche offline.

Per eseguire lo scanner direttamente oppure usare impostazioni esistenti, dal checkout AWDF:

```powershell
node scripts/describe-skill.mjs "D:/progetti/mio-progetto" --folder "D:/progetti/altro" --host codex
node scripts/describe-skill.mjs "D:/progetti/mio-progetto" --settings "D:/progetti/mio-progetto/ai-setup-settings.json"
```

Con `--settings` la scansione parte dalle cartelle autorizzate nel file selezionato. Da terminale, `--host` aggiunge la cartella personale e puoi ripetere `--folder` per ogni cartella aggiuntiva. Il checkout AWDF e le dipendenze devono restare disponibili per rigenerare gli output.

[Installazione per tutti i client](../../docs/INSTALLATION.md) · [Istruzioni della skill](SKILL.md)
