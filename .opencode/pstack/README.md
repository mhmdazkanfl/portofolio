# pstack for OpenCode

pstack helps you write less, but higher quality code. It gives OpenCode a set of rigorous engineering workflows, review panels, and subagents that you can parallelize with confidence.

This is the OpenCode edition of [pstack](https://github.com/cursor/plugins/tree/main/pstack) by [poteto](https://x.com/poteto), generated from the Cursor source. Every command is namespaced `/pstack/<name>`. The skills keep their original names and behavior where OpenCode supports it. The adapter at [`docs/harness/opencode.md`](docs/harness/opencode.md) maps every remaining Cursor name.

## Install

### Plugin (recommended)

The plugin registers every skill, command, and agent from `manifest.json` at startup.

```bash
mkdir -p ~/.config/opencode
cp -R <this-tree> ~/.config/opencode/pstack
mkdir -p ~/.config/opencode/plugins
cp <this-tree>/plugin.js ~/.config/opencode/plugins/pstack.js
```

From this repository, use the installer:

```bash
node scripts/install-pstack-opencode.mjs --global
node scripts/install-pstack-opencode.mjs --project
```

### Native files

OpenCode also discovers skills, commands, and agents directly from the config directories. The installer can place them there:

```bash
node scripts/install-pstack-opencode.mjs --global --mode native
```

That copies `skills/pstack`, `commands/pstack`, the two agents, `docs`, `README.md`, and `LICENSE` directly into the OpenCode config directory, so the relative links in the docs stay valid. Do not enable both the plugin and the native files at once; you would register the same names twice. Skill IDs are unprefixed (`architect`, not `pstack/architect`), so a user skill with the same ID collides in either layout; rename or remove it first.

### Project install

Use `--project` to install under the current repository's `.opencode` directory, or `--target <dir>` for a custom config directory. Add `--dry-run` to preview and `--check` to verify an install.

## Commands

| Command | What it does |
| --- | --- |
| [`/pstack/architect`](commands/pstack/architect.md) | Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in. Use for /pstack/architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape. |
| [`/pstack/arena`](commands/pstack/arena.md) | Spawn N parallel candidates at the same task, pick a base, graft the strongest parts of the losers into it. Use for /pstack/arena, 'arena this', 'throw it in the arena', or when one attempt at a non-trivial artifact would lock in the wrong shape. |
| [`/pstack/automate-me`](commands/pstack/automate-me.md) | Use for "automate me", "create/update/refresh my -mode skill", "turn/capture my preferences or working style into a skill", or wanting agents to follow how the user works. Drafts or revises a personal -mode skill via a direct authoring pass + unslop, optionally pulling fresh evidence from recent sessions. |
| [`/pstack/benchmark-checklist`](commands/pstack/benchmark-checklist.md) | Vet a perf measurement (limiter, tuning, limits, errors, repeatability, relevance, and whether the work happened) before you report or act on it. Use when you run a benchmark or report a speedup or regression you measured. |
| [`/pstack/blast-radius`](commands/pstack/blast-radius.md) | Find what a change could break somewhere else before it ships, beyond the diff, and prove the one fact it's safe because of by running real code instead of writing it up. Use for 'blast radius of X', 'what could this break', or reviewing a small diff you don't trust. |
| [`/pstack/bro`](commands/pstack/bro.md) | Restate the last message in plain human language, with no jargon. |
| [`/pstack/correct`](commands/pstack/correct.md) | Find the mistakes agents keep repeating in this repo and make each one impossible. Try architecture first, then types, then a lint whose error names the fix, then a test, and write docs last. Prove each check fails on a real past mistake. Repeat this each time the operator corrects you. Use for /pstack/correct. |
| [`/pstack/create-formal-verification-skill`](commands/pstack/create-formal-verification-skill.md) | Generate a project-local skill that formally verifies the code where a bug costs the most and tests reach the least, in any language, with whichever verification tool fits. Use for /pstack/create-formal-verification-skill, "model-check this race", "prove this invariant", or when concurrency, retries, state machines, parsers, or unsafe code need more than tests. |
| [`/pstack/create-verification-skill`](commands/pstack/create-verification-skill.md) | Generate a project-local verification skill that drives your app the way a user does — any language, framework, or platform. Use for /pstack/create-verification-skill, "make a control skill for this repo", or when a project has no scripted way to prove UI/CLI/service behavior. |
| [`/pstack/figure-it-out`](commands/pstack/figure-it-out.md) | Design an auditable playbook when no narrower one fits: a large migration, an ambitious multi-part change, or work a human reviews after stepping away. Scales rigor to the task, runs a hypothesis loop, and logs decisions. Use for /pstack/figure-it-out or 'figure it out'. |
| [`/pstack/how`](commands/pstack/how.md) | Use for "how does X work", code walkthroughs before changing something, and placement / ownership / layering questions ("where should this live", "which package owns this", "is this the right layer"). Explains subsystem architecture, runtime flow, onboarding mental models. Use why for motivation. |
| [`/pstack/in-your-own-words`](commands/pstack/in-your-own-words.md) | Restate in your own words what you think the user's goals are and what problem they're trying to solve. Use for /pstack/in-your-own-words. |
| [`/pstack/interrogate`](commands/pstack/interrogate.md) | Use for "interrogate", "adversarial review", "multi-model review", "challenge this", "stress test this code", "find blind spots", or "tear this apart". Multiple LLM reviewers challenge changes from independent angles. |
| [`/pstack/ketchup`](commands/pstack/ketchup.md) | Catch the user up on what changed in this chat since their last message, in plain words and small visuals. List every item waiting on them with what they need to decide it from the reply alone. Use for /pstack/ketchup. |
| [`/pstack/ketchup-video`](commands/pstack/ketchup-video.md) | Catch the user up like /pstack/ketchup, with a short silent video of slides for what happened and the waiting calls as text under it. Use for /pstack/ketchup-video. |
| [`/pstack/maintain-formal-verification-skill`](commands/pstack/maintain-formal-verification-skill.md) | Bring a project's formal verification back in line with the code after the code changes: find the commits that touched verified code, update the model, harness, or properties to describe the code as it is now, rerun, and say whether each failure is drift in the verification or a bug in the code. Use for /pstack/maintain-formal-verification-skill, "is the model still true to the code", or after merges and refactors that touched verified code without rechecking it. |
| [`/pstack/maintain-verification-skill`](commands/pstack/maintain-verification-skill.md) | Periodic pass that keeps a project's verification skill and feature map honest: parallel source readers per feature, one live session driving every feature, at most one PR of proven corrections. Use for /pstack/maintain-verification-skill or "audit the verify skill". |
| [`/pstack/no-comments`](commands/pstack/no-comments.md) | Spawn Comment Sicko, fix accepted findings, and offer encodings for claimed constraints. |
| [`/pstack/poteto-help`](commands/pstack/poteto-help.md) | Guides users through pstack setup, /pstack/poteto-mode, and picking the skill, playbook, or principle for a task. Use for /pstack/poteto-help with a question. |
| [`/pstack/poteto-mode`](commands/pstack/poteto-mode.md) | poteto's agent style for concise, detailed responses, deliberate subagents, unslopped prose, simple code, and verified work. Use for poteto, /pstack/poteto-mode, or requests to work in this style. |
| [`/pstack/principle-attack-the-premise`](commands/pstack/principle-attack-the-premise.md) | Apply when two or more fixes that share one premise have failed the same gate. Write the premise down and test it directly before you write another fix that assumes it. |
| [`/pstack/principle-boundary-discipline`](commands/pstack/principle-boundary-discipline.md) | Apply when wiring validation, error handling, or framework adapters. Concentrate guards at system boundaries (CLI, config, network, external APIs); trust internal types and keep business logic in pure functions. |
| [`/pstack/principle-build-the-lever`](commands/pstack/principle-build-the-lever.md) | Apply to any non-trivial work, not just bulk work: edits, migrations, analyses, checks. Build the tool that does it or proves it (codemod, script, generator, or a skill your subagents follow) instead of working by hand. The tool is the artifact a reviewer can rerun. |
| [`/pstack/principle-encode-lessons-in-structure`](commands/pstack/principle-encode-lessons-in-structure.md) | Apply when you catch yourself writing the same instruction a second time, or notice a recurring correction. Encode the rule as a lint, metadata flag, runtime check, or script instead of more text. |
| [`/pstack/principle-exhaust-the-design-space`](commands/pstack/principle-exhaust-the-design-space.md) | Apply when facing a novel UI interaction or architectural decision with no precedent in the codebase. Build 2-3 competing prototypes and compare side by side before committing. |
| [`/pstack/principle-experience-first`](commands/pstack/principle-experience-first.md) | Apply when product, UX, or feature-scope tradeoffs come up. Choose user delight over implementation convenience; ship fewer polished features over more rough ones. |
| [`/pstack/principle-explain-the-number`](commands/pstack/principle-explain-the-number.md) | Apply before you trust, report, or act on a number you measured: a speedup, a regression, a throughput, a latency, or an eval result. Find what limits it, and rule out that it measured something other than the work you think. |
| [`/pstack/principle-fix-root-causes`](commands/pstack/principle-fix-root-causes.md) | Apply when debugging. Trace each symptom back to the first place the system went wrong and fix it there. A guard is a fix only when the state it handles is legitimate. |
| [`/pstack/principle-foundational-thinking`](commands/pstack/principle-foundational-thinking.md) | Apply before writing logic: choosing core types and data structures, sequencing scaffold-vs-feature work, asking what concurrent actors share. Get the data structures right so downstream code becomes obvious. |
| [`/pstack/principle-guard-the-context-window`](commands/pstack/principle-guard-the-context-window.md) | Apply when context is filling up: large outputs, long files, repeated reads, fan-out planning. Route bulk to subagents; keep summaries in the main thread, not raw payloads. |
| [`/pstack/principle-laziness-protocol`](commands/pstack/principle-laziness-protocol.md) | Apply when refactoring, evaluating diff size, or tempted to add abstractions, layers, or signal threading. Bias toward deletion and the smallest change that solves the problem. |
| [`/pstack/principle-make-operations-idempotent`](commands/pstack/principle-make-operations-idempotent.md) | Apply when designing commands, lifecycle steps, or processing loops that run amid crashes, restarts, and retries. Converge to the same end state regardless of partial prior runs. |
| [`/pstack/principle-migrate-callers-then-delete-legacy-apis`](commands/pstack/principle-migrate-callers-then-delete-legacy-apis.md) | Apply when introducing a new internal API while old callers still exist. Migrate callers and delete the old API in the same wave instead of preserving compatibility layers. |
| [`/pstack/principle-minimize-reader-load`](commands/pstack/principle-minimize-reader-load.md) | Apply when reviewing or shaping code that's hard to trace. Count layers between question and answer, and hidden state in the reader's head; collapse one-caller wrappers and shrink mutable scope. |
| [`/pstack/principle-model-the-domain`](commands/pstack/principle-model-the-domain.md) | Apply when writing stateful logic, or when code branches a lot or repeats a shape assumption across files. |
| [`/pstack/principle-never-block-on-the-human`](commands/pstack/principle-never-block-on-the-human.md) | Apply when tempted to ask 'should I do X?' on reversible work. |
| [`/pstack/principle-outcome-oriented-execution`](commands/pstack/principle-outcome-oriented-execution.md) | Apply during planned rewrites and migrations with explicit phase boundaries. Converge on the target architecture; don't preserve smooth intermediate states with throwaway compatibility code. |
| [`/pstack/principle-prove-it-works`](commands/pstack/principle-prove-it-works.md) | Apply after completing a task, before declaring done. Verify against the real artifact (run the feature, read the actual value, inspect the diff), not a proxy, self-report, or 'it compiles.' |
| [`/pstack/principle-redesign-from-first-principles`](commands/pstack/principle-redesign-from-first-principles.md) | Apply when integrating a new requirement into an existing design. |
| [`/pstack/principle-separate-before-serializing-shared-state`](commands/pstack/principle-separate-before-serializing-shared-state.md) | Apply when concurrent actors might write to the same file, branch, key, or state object. Eliminate the sharing first; serialize structurally only when one shared writer is a real invariant. |
| [`/pstack/principle-sequence-verifiable-units`](commands/pstack/principle-sequence-verifiable-units.md) | Apply to multi-step work (sweeps, migrations, runs of similar edits) and to how you stack commits and PRs. Break work into small units that each end in a verifiable state, check each before the next, and order delivery so the sequence proves itself to a reviewer. |
| [`/pstack/principle-subtract-before-you-add`](commands/pstack/principle-subtract-before-you-add.md) | Apply when sequencing an addition, refactor, or rewrite. Remove dead code, redundant validators, and stub references first, then build on the simpler base. |
| [`/pstack/principle-test-behavior-not-implementation`](commands/pstack/principle-test-behavior-not-implementation.md) | Apply when you write, change, or keep a test. Assert what the code's users can observe, so that the test fails when that behavior breaks and keeps passing when only the internals change. |
| [`/pstack/principle-type-system-discipline`](commands/pstack/principle-type-system-discipline.md) | Apply when designing types, reviewing a function signature, or writing code in any statically-typed language. Make illegal states unrepresentable, brand semantic primitives, parse external data at boundaries, exhaust variants, derive from authoritative schemas. |
| [`/pstack/recall`](commands/pstack/recall.md) | Reconstruct your recent working context from your own chat history, live state, and the shared record (user reports, prior fixes, incidents), then hand back a tight current-state brief. Use for 'recall my work on X', 'catch me up', 'what have I been working on', 'where did I leave off', before starting or resuming work. |
| [`/pstack/reflect`](commands/pstack/reflect.md) | Spawn three parallel review subagents over the active transcript, surface learnings, and route each to a concrete edit on an existing skill. Use when the user says reflect. |
| [`/pstack/setup-pstack`](commands/pstack/setup-pstack.md) | Configure this project's pstack models and reasoning budget. Detects available OpenCode models, writes project-local role preferences, and registers them as project instructions. Use for /pstack/setup-pstack, "configure pstack models", "pstack budget", or changing pstack's model choices. |
| [`/pstack/sharpen`](commands/pstack/sharpen.md) | Make a task deeper, not bigger, then rewrite the prompt. Use for /pstack/sharpen. |
| [`/pstack/show-me-your-work`](commands/pstack/show-me-your-work.md) | Keep a reviewable decision trail for long-running or unattended work: a TSV log with one row per decision (what, why, evidence, result). Local by default; commit it when a reviewer needs the trail to trust the result. Use for /pstack/show-me-your-work, autonomous or multi-phase runs, or work a human reviews after stepping away. |
| [`/pstack/statechart`](commands/pstack/statechart.md) | Check a TLA+ model of a system that moves between states, such as a product flow, a protocol, or a service, and draw it as a Mermaid statechart. The report gives the shortest path to each state that breaks a rule. Use for /pstack/statechart, or to show a bug as a path through states. |
| [`/pstack/swarm`](commands/pstack/swarm.md) | Fan out N parallel workers, drain them, and return one report. Use for /pstack/swarm, 'swarm this', or parallel coverage, races, gauntlets, and exploration. |
| [`/pstack/tdd`](commands/pstack/tdd.md) | Use only when the user explicitly asks for TDD, a failing test, or a regression test, OR when the bug has an obvious cheap local test target. Skip when the test path is unclear, expensive, integration-heavy, or not requested. |
| [`/pstack/teach`](commands/pstack/teach.md) | Explain a body of work plainly so a person actually understands it. Runs the `how` and `why` skills and weaves what they find into one clear explanation. Use for 'teach me this', 'help me really understand X', 'explain this change or subsystem to me'. |
| [`/pstack/technical-writing`](commands/pstack/technical-writing.md) | Layered technical-writing standard: Diátaxis structure, Google developer style sentences, STE instruction rules, Global English syntax. Use for /pstack/technical-writing or when writing or reviewing docs, RFCs, readmes, PR descriptions, or commit messages. |
| [`/pstack/typescript-best-practices`](commands/pstack/typescript-best-practices.md) | TypeScript best practices. Use when reading or editing any .ts or .tsx file. |
| [`/pstack/unslop`](commands/pstack/unslop.md) | Cut AI tells from any writing. |
| [`/pstack/why`](commands/pstack/why.md) | Use for 'why does X work this way', 'why we picked Y', design rationale, regressions, postmortems, or data-backed thresholds. Discovers available MCPs and queries each evidence category (source control, issue tracker, long-form docs, real-time chat, infrastructure observability, error tracking, product analytics warehouse) in parallel, then returns a cited read on decisions and tradeoffs. Use how for runtime behavior. |

## Agents

pstack ships two OpenCode subagents:

- [`poteto-agent`](agents/poteto-agent.md) is the delegate that reads `poteto-mode` in full before working. Use it for code-writing and helper tasks spawned during a `/pstack/poteto-mode` run.
- [`comment-sicko`](agents/comment-sicko.md) is the read-only comment reviewer. Invoke it through `/pstack/no-comments` rather than directly.

Both are `mode: subagent` and omit `model`, so they inherit the parent model unless a skill gives them one.

## Models

Run `/pstack/setup-pstack` per project. It detects the models available from `opencode models`, asks for a reasoning budget, and writes `.opencode/pstack-models.md` at the project root. Setup registers it once in an existing project OpenCode config's `instructions` array, preserving unrelated settings, instruction entries, and JSONC comments; if no config exists, it creates `.opencode/opencode.jsonc`. OpenCode automatically loads these preferences in project sessions, even when the plugin is installed globally. Keep `AGENTS.md` for agent behavior, not model preferences. Role values are OpenCode refs such as `opencode/claude-opus-5-5#xhigh`, or `inherit-parent` / `auto` to use the parent model. These guide pstack subagent choices; they do not change the primary model. Legacy global or Cursor role files are not imported or removed automatically. Commit the role file and project config if the team should share those choices.

## How it works

The generated tree contains:

```text
skills/pstack/<id>/SKILL.md   # skill content and resources
commands/pstack/<id>.md       # native /pstack/<id> command
agents/<id>.md                # OpenCode subagent
docs/guide/                   # the pstack guide, adapted
docs/harness/opencode.md      # Cursor-to-OpenCode mapping
manifest.json                 # skills, commands, and agents for the plugin
plugin.js                     # runtime registration
package.json                  # optional npm/Git packaging
```

With the plugin, `plugin.js` reads `manifest.json`, loads each skill's body, registers `/pstack/<id>` commands that attach the skill through `ctx.session.prompt`, and creates the two subagents. With native files, OpenCode discovers `skills/pstack/<id>/SKILL.md` as skill id `<id>` and `commands/pstack/<id>.md` as command `pstack/<id>`.

Hidden skills (`disable-model-invocation: true`) stay loadable by id. `/pstack/setup-pstack` is the only skill that can auto-invoke. Use `/pstack/<name>` or the `skill` tool to load the rest.

## OpenCode adaptation

| Cursor | OpenCode |
| --- | --- |
| `Task` | `subagent` |
| `AskQuestion` | `question` |
| `subagent_type` | `agent` |
| `generalPurpose` | `general` |
| `readonly: true` | `agent: "explore"`, or `general` with a no-write brief when MCP is needed |
| `run_in_background: true` | `background: true` |
| `resume` | `sessionID` |
| Cursor cloud agent | a git worktree per worker, or sequential work |
| `~/.cursor/rules/pstack-models.mdc` | project `.opencode/pstack-models.md`, registered in project `instructions` |
| Transcript paths under `~/.cursor/projects` | `opencode session list` and `opencode session export` |
| MCP discovery from `mcps/` | `opencode mcp list` |
| Cursor model slugs | `provider/model#variant`, or `inherit-parent` |

Cursor-only features are skipped with a one-line note: Cursor Automations, Bugbot routines, Cursor cloud agents and Projects, Custom Modes, `/loop`, and `create-skill`. The Grok Bot skill `/make-bot-ui` and the `automations/benny` pack are omitted from this tree; their upstream copies remain on GitHub. See the [adapter](docs/harness/opencode.md) for the full mapping and the behavior rules.

## Guide

The [pstack guide](docs/guide/README.md) is included, adapted for OpenCode. The [adapter](docs/harness/opencode.md) is the authority when a guide page still mentions a Cursor-only feature.

## Regenerate

This tree is generated. Do not edit it by hand. From the repository root:

```bash
node scripts/generate-pstack-opencode-tree.mjs
node scripts/generate-pstack-opencode-tree.mjs --check
```

The generator copies the vendored pstack sources, applies the OpenCode rewrites, generates the commands, agents, manifest, plugin, and this README, validates frontmatter and links, and fails on drift.

## Credit and license

pstack is by [poteto](https://x.com/poteto). The original source is [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack). This adaptation keeps the upstream MIT license; see [LICENSE](LICENSE).
