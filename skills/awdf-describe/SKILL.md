---
name: awdf-describe
description: Describe a Codex, Claude Code or GitHub Copilot setup as validated AWDF 2.0 and an offline HTML map of configuration, instructions and linked resources.
---

# Describe an AI workspace

At startup, ask which project folders to scan. Offer the current workspace and accept one or more paths. Wait for the answer unless the user already selected the folders or a settings file. Tell the user that the scan also includes the launching client's personal configuration if present.

Run `node scripts/describe-skill.mjs "<FIRST_FOLDER>" --host <HOST_CLIENT>`. Repeat `--folder "<OTHER_FOLDER>"` for additional folders. The outputs go in the first folder. The host adds `~/.codex` for Codex, `~/.claude` for Claude Code or `~/.copilot` for GitHub Copilot CLI. For a project-only scan requested by the user, omit `--host`. The installed host is separate from `--tool <client>`, which selects the client being described. Use `--settings "<SETTINGS>"` only with authorized settings roots. If running from the source skill, substitute the actual host ID.

Delegate source collection to the scanner. Read its summary to check the client, task scope, source coverage, resource contracts and limitations.

Link both artifacts from the summary. `ai-setup.awdf` contains the validated data and `ai-setup.html` opens directly in a browser. Report material limitations. See [description policy](references/description-policy.md) for collection details and troubleshooting.
