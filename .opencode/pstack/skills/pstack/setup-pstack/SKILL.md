---
name: setup-pstack
description: Configure this project's pstack models and reasoning budget. Detects available OpenCode models, writes project-local role preferences, and registers them as project instructions. Use for /pstack/setup-pstack, "configure pstack models", "pstack budget", or changing pstack's model choices.
---

# Setup pstack

In OpenCode, read the OpenCode adapter (`docs/harness/opencode.md` in the pstack install) once per session before you follow this skill. It maps any remaining Cursor name.

Write `.opencode/pstack-models.md` at the project root and register it in the project's OpenCode `instructions` array. OpenCode automatically includes these preferences in this project's sessions. Keep `AGENTS.md` for agent behavior, not model configuration. Do not write Cursor rules or global OpenCode preferences.

## Steps

### 1. Detect available models

Run `opencode models` and enumerate the refs it prints. For each ref, use the model picker or the provider metadata to learn its variants. Variants are written after `#`, such as `opencode/claude-opus-5-5#xhigh`. If you cannot see a model's variants, use `#high` or omit the variant. The aliases `inherit-parent` and `auto` are always valid even though they are not model refs.

If `opencode models` prints nothing, ask the user to authenticate a provider or paste the refs they have access to. Never write a real ref you have not confirmed is available.

### 2. Load current state

Identify the project root before writing anything; do not create preferences in an arbitrary nested working directory or in the installed pstack tree. If the project boundary is ambiguous, ask the user. All paths below are relative to that root.

The default role-to-model mapping is the file shape shown in step 5 below. If `.opencode/pstack-models.md` already exists, read it and treat its `# budget` line and its role values as the current choices. Otherwise start from those defaults. A line whose role is not in step 5, such as `how critics`, is from a retired role. Drop it. Do not silently import a legacy global or Cursor role file; offer to migrate its choices only if the user wants them in this project, preserving the original file.

### 3. Budget, map, and confirm

**(a) Ask for a budget.** Prefer the `question` tool over free text. Offer these four options with these exact labels, and name the current budget when the file records one. With no file, say that `large` matches the skill defaults.

- `unlimited — max reasoning`
- `large — xhigh reasoning`
- `medium — high reasoning`
- `small — medium reasoning`

**(b) Apply it.** Build the working table from the skill defaults, and on a re-run keep any role you changed by ref, list, or alias (`inherit-parent`, `auto`). `unlimited`, `large`, `medium`, and `small` set the variant of every real ref, panel entries included, to `max`, `xhigh`, `high`, or `medium`. The variant is the token after `#`. If the model has no such variant, use its closest available variant at or below the target, else mark the role as needing a choice. `inherit-parent` and `auto` do not change. So `unlimited` turns `opencode/claude-opus-5-5#xhigh` into `opencode/claude-opus-5-5#max`. The Grok default tops out at `xhigh`, so under `unlimited` it stays `opencode/grok-4.7#xhigh`. `large` keeps both defaults. `small` turns them into `opencode/claude-opus-5-5#medium` and `opencode/grok-4.7#medium`.

**(c) Show the roles and confirm.** Show every role with its model, marking any real ref not in the detected set as needing a choice. Also list each line step 2 dropped. Ask whether to accept as-is or change specific roles, offering the detected models plus `inherit-parent` and `auto` (both mean: this role runs on the parent chat model) as the options. Prefer the `question` tool over free text. For panel roles (arena runners, architect runners, interrogate reviewers) the value is a list, and one subagent runs per entry, alias entries included, so the list length sets the count. `arena cross-judge pool` is also a list, but Arena selects one value from it whose model family differs from the parent's when possible. `swarm workers` is the default model for every worker unless a race or comparison assigns another model per arm.

### 4. Validate

Every real ref written must be in the detected set, and its variant must be one the model offers. `inherit-parent` and `auto` always pass. If a chosen ref or variant is not available, stop and ask again.

### 5. Write the role file

Write `.opencode/pstack-models.md` with no frontmatter: the comment lines, a `# budget` line with the chosen label and its target variant, and one line per role, using the same labels poteto-mode uses. Overwrite the whole role file so re-runs stay idempotent. Shape:

```
# pstack model configuration for OpenCode. One line per role. Delete a line to fall back to the skill default.
# Scope: pstack subagent roles in this project only. These preferences do not change the primary model or apply to unrelated tasks.
# Values are `provider/model#variant`, or `inherit-parent` / `auto` for the parent chat model. Alias entries in a panel list still count toward its fan-out.
# budget: large (xhigh)
feature, refactoring: opencode/grok-4.7#xhigh
bug-fix: opencode/grok-4.7#xhigh
perf-issue: opencode/grok-4.7#xhigh
hillclimb: opencode/grok-4.7#xhigh
judgment and prose: opencode/claude-opus-5-5#xhigh
hardest tasks: opencode/claude-opus-5-5#xhigh
how explorer: opencode/grok-4.7#xhigh
how explainer: opencode/claude-opus-5-5#xhigh
why investigators: opencode/grok-4.7#xhigh
why synthesizer: opencode/claude-opus-5-5#xhigh
reflect tooling: opencode/grok-4.7#xhigh
reflect judgment, divergent, synthesizer: opencode/claude-opus-5-5#xhigh
arena runners: opencode/claude-opus-5-5#xhigh, opencode/grok-4.7#xhigh
arena cross-judge pool: opencode/claude-opus-5-5#xhigh, opencode/grok-4.7#xhigh
swarm workers: opencode/grok-4.7#xhigh
architect runners: opencode/claude-opus-5-5#xhigh, opencode/grok-4.7#xhigh
interrogate reviewers: opencode/claude-opus-5-5#xhigh, opencode/grok-4.7#xhigh
```

### 6. Register project instructions and confirm

Use an existing project-root `.opencode/opencode.jsonc` or `.opencode/opencode.json` when present; otherwise use an existing root `opencode.jsonc` or `opencode.json`. If no project config exists, create `.opencode/opencode.jsonc`. If multiple candidates exist, inspect their merged configuration and edit one appropriate file, not every file. Never create a second JSON/JSONC sibling beside an existing config.

Preserve all unrelated settings, existing instruction entries, and JSONC comments. Add `.opencode/pstack-models.md` to the `instructions` array once (unless an existing path or glob already includes the same file). Instruction paths resolve from the workspace toward the project root, not relative to the `.opencode` config directory. Include the published `$schema` in a new config:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": [".opencode/pstack-models.md"]
}
```

Validate the config remains valid JSON/JSONC and the instruction entry resolves to the role file. Re-running setup must not duplicate entries. Do not change global configuration or `AGENTS.md`, and do not delete legacy files or global instruction registrations without the user's permission. If a legacy global role file is still registered, warn that it also loads and offer a separate migration to avoid conflicting preferences.

Tell the user both paths written and that OpenCode automatically loads the role preferences for this project. Config changes reload automatically; no restart is needed. Re-running this skill updates the project preferences. The file is prompt guidance for pstack subagent calls, not an enforced runtime model setting.

### 7. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a `verify-*` skill, or an existing harness). If not, offer once: "want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with `/pstack/create-verification-skill`." On yes, invoke `/pstack/create-verification-skill`. On no, move on without pushing.

### 8. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill that runs a model checker, a proof, or another verifier against the code). If not, offer once: "want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with `/pstack/create-formal-verification-skill`." On yes, invoke `/pstack/create-formal-verification-skill`. On no, move on without pushing.
