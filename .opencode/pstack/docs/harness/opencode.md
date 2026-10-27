# pstack in OpenCode

pstack skills use Cursor names. In OpenCode, read this file once per session, then map each Cursor name in a skill with the tables below. `<pstack>` means the folder that holds `skills/`, `commands/`, and `docs/`: `~/.config/opencode/pstack` for a plugin install, or the OpenCode config directory itself for a native install. If a Cursor field has no row, drop it and say so. Never pass a field or value the tool schema rejects.

OpenCode loads pstack in one of two ways:

- The plugin entry at `~/.config/opencode/plugins/pstack.js` registers every skill, command, and agent from `<pstack>/manifest.json` at startup.
- A native file install puts `skills/pstack`, `commands/pstack`, and `agents/*.md` under the OpenCode config directory. Both layouts expose the same names.

Commands are `/pstack/<name>`. Skills are loaded by the `skill` tool with id `<name>`. Subagents are loaded by the `subagent` tool with `agent: "<name>"`.

## Tools

| Cursor | OpenCode |
| --- | --- |
| `Task` | `subagent` |
| `AskQuestion` | `question`. Ask in plain text when the tool is unavailable. |
| Open a todolist | Use `todowrite` when `experimental.todo` is enabled. Otherwise keep the list in your reply and update it at each phase. |
| Run another pstack skill (`/name` or "the **name** skill") | Call the `skill` tool with id `<name>`, or tell the user to run `/pstack/<name>`. Do not hand-copy the skill body; the tool loads the full `SKILL.md` and its resources. |
| `Read` | `read` |
| `Shell` | `bash` |
| `Grep`, `Glob` | `grep`, `glob` |
| `Write`, `Edit`, `Delete` | `write`, `edit`, `patch`; use `bash` for deletes and say what you removed. |
| `WebSearch`, `WebFetch` | `websearch`, `webfetch` |
| `TodoWrite` | `todowrite` when enabled; otherwise the reply list above. |
| `update_state`, `SendToUser` | No equivalent. See Cursor-only features. |

## Subagent fields

| Cursor | OpenCode |
| --- | --- |
| `subagent_type: generalPurpose` | `agent: "general"` |
| `poteto-agent`, `comment-sicko` | `agent: "poteto-agent"`, `agent: "comment-sicko"` |
| `readonly: true` | `agent: "explore"` for a read-only code investigation. `explore` has no MCP access, so when the work needs MCP lookups use `agent: "general"` and put "do not edit files or mutate state" in the prompt. Check `git status` afterward when the brief touches a dirty tree. |
| `readonly: false` | `agent: "general"`. It keeps MCP and write access. |
| `model: <slug>` | `model: "provider/model"` or `model: "provider/model#variant"`. Omit it to inherit the parent model. |
| `environment: "local"` | Omit. |
| `environment: "cloud"` | No direct equivalent. Isolate the worker with a git worktree, or run the work sequentially. Name the worktree path in the prompt. |
| `cloud_base_branch: <branch>` | Create or check out a worktree at `<branch>` before spawning, and put that path and branch in the prompt. |
| `run_in_background: true` | `background: true` |
| `resume` | `sessionID`. Pass the id of the subagent session to continue it. |
| `file_attachments` | List the paths in the prompt. The subagent reads them with `read`. |
| `is_background: true` (agent frontmatter) | Omit. Background is a per-call `subagent` field. |

The `subagent` tool returns a result to the parent. If the parent needs the child's session id later, keep it from the tool output. Never resume an idle worker just to check on it; probe the filesystem, `git`, and the forge instead.

## Models

OpenCode addresses models as `provider/model` and appends a variant as `provider/model#variant`. List what is available with `opencode models`. List variants with `opencode models` or the model picker; common reasoning variants are `low`, `medium`, `high`, `xhigh`, and `max`.

| Cursor | OpenCode |
| --- | --- |
| `claude-opus-5-5-xhigh` | `opencode/claude-opus-5-5#xhigh` |
| `claude-opus-5-5-medium` | `opencode/claude-opus-5-5#medium` |
| `claude-opus-5-5-max` | `opencode/claude-opus-5-5#max` |
| `grok-4.7-xhigh-fast` | `opencode/grok-4.7#xhigh` |
| `grok-4.7-medium-fast` | `opencode/grok-4.7#medium` |
| `auto`, `inherit-parent` | Omit `model` so the role runs on the parent model. |
| `claude-*`, `grok-*`, `gpt-*`, `composer-*`, `cursor-grok-*` family matching | Match the OpenCode provider and model family by prefix. OpenCode has no `composer-*` or `cursor-grok-*` families; use the nearest available model of the same family, or `inherit-parent` when none exists. |
| `-fast` suffix | Drop it. OpenCode variants change reasoning effort, not speed. When latency matters, pick a smaller or faster model ref instead. |

Role choices live in the project-root `.opencode/pstack-models.md`. Setup registers this file in the project's OpenCode `instructions` array, so OpenCode automatically includes it in project sessions. Use the loaded role preferences; if they are not in context, read the project file once when a skill names a role. Do not fall back to a global or Cursor role file. If the file or the role's line is missing, use the skill's default. A role value is already an OpenCode ref such as `opencode/claude-opus-5-5#xhigh`, or `inherit-parent` / `auto`. These are preferences for pstack subagent roles, not a change to the primary model or unrelated tasks.

If a value names a model or variant that `opencode models` does not list, use the skill default and say so. Do not invent a provider, model, or variant.

## setup-pstack

Use OpenCode's project-local configured instructions instead of Cursor rule metadata. Follow the skill's steps with these changes:

- **Detect.** Run `opencode models` and keep only the refs and variants the user can actually use. Write real refs as `provider/model#variant`. The aliases `inherit-parent` and `auto` are always valid.
- **Defaults.** Map the Cursor defaults with the Models table above: `claude-opus-5-5-xhigh` becomes `opencode/claude-opus-5-5#xhigh`, and `grok-4.7-xhigh-fast` becomes `opencode/grok-4.7#xhigh`.
- **Budget.** Apply the budget to the variant token, the last token of a ref: `max`, `xhigh`, `high`, or `medium`. A model with no such variant uses its closest available variant at or below the target. `inherit-parent` and `auto` do not change.
- **Write.** Write `.opencode/pstack-models.md` at the project root with no frontmatter, then the comment lines, the `# budget` line, and one line per role. Overwrite the whole role file. Keep `AGENTS.md` for agent behavior; never put the role lines there.
- **Load.** Register `.opencode/pstack-models.md` once in a project OpenCode config's `instructions` array. Reuse an existing JSON/JSONC config, preserving unrelated settings, instruction entries, and comments; otherwise create `.opencode/opencode.jsonc` with the published `$schema`. Instruction paths resolve from the workspace toward the project root, not relative to the config directory. This automatically loads the preferences in project sessions without a restart. Never register them globally.
- **Legacy preferences.** Do not silently import, delete, or rewrite a global OpenCode or Cursor role file. Offer migration of its choices into this project, and warn if a legacy global instruction registration would load conflicting preferences.

## Paths

| Cursor | OpenCode |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.opencode/skills/`, `~/.config/opencode/skills/` |
| `~/.cursor/plugins/`, `.cursor-plugin/plugin.json` | `~/.config/opencode/pstack/` for the tree, `~/.config/opencode/plugins/pstack.js` for the plugin entry, or `opencode plugin add <package>` |
| `.cursor/rules/*.mdc`, always-applied rules | `AGENTS.md` for agent behavior, or configured project `instructions` for separate files. Model preferences use `.opencode/pstack-models.md`, registered as project instructions. OpenCode never reads `.mdc` files. |
| `https://github.com/cursor/plugins/blob/main/pstack/<path>` | `<pstack>/<path>` when the file is installed. The tree ships the skills, `docs/guide/`, `README.md`, and `LICENSE`. Read the local copy and never fetch it. Give the user the URL when they need a link. |
| Transcripts in `~/.cursor/projects/<slug>/agent-transcripts/` | `opencode session list -n <N> --format json`, filtered by the `directory` field to the active workspace, then `opencode session export <session-id>`. Subagent sessions also appear in the list and can be exported by id. |
| MCP servers in the `mcps/` directory Cursor exposes | `opencode mcp list`. Use the tools the session actually offers; do not guess a server's tool names. |

## Cursor-only features

OpenCode has no Cursor Automations, Bugbot, Cursor cloud agents, Cursor Projects, Custom Modes, `/loop`, or built-in `create-skill`. When a step needs one, put one line in your reply, `Skipped in OpenCode: <step>. <reason>.`, then go on to the next step. Do not stop, ask, or retry. When a later step needs what the skipped step made, such as a URL or a key, leave a placeholder and name it in the line.

| Cursor | OpenCode |
| --- | --- |
| Cursor Automations: routines, `update_state` routine calls, `api2.cursor.sh/automations` webhooks, routine wakes, and `SendToUser` secret requests | Skip with the line. |
| Bugbot | Bugbot comments on a GitHub PR are ordinary review threads. Triage them with the forge command that the step gives, such as `gh api`. Skip a step that starts, waits for, or configures Bugbot when the PR has no Bugbot check or comment. |
| Cursor cloud agents | Use a git worktree, as in Subagent fields. Skip a step that needs the cloud agent itself, such as its dashboard status or its own machine. |
| Cursor Projects and other persistent cloud coordinators | Use a long-running OpenCode session plus worktrees, or run the work sequentially. Skip a step that needs the coordinator's persistent thread or dashboard. |
| Custom Modes | OpenCode has no persistent mode. Run `/pstack/poteto-mode` on each task that needs it, or add the skill's instructions to `AGENTS.md` when the user wants the style always on. |
| `/loop` | OpenCode has no built-in loop command. Repeat turns manually, or run a shell loop with a checkable finish predicate. Skip a step that needs Cursor's loop UI. |
| `create-skill` | Author the skill directly at `.opencode/skills/<name>/SKILL.md` or `~/.config/opencode/skills/<name>/SKILL.md`, with YAML frontmatter (`name`, `description`, and `disable-model-invocation` when it should not auto-invoke). |
| `cursor-team-kit` skills such as `control-cli` and `control-ui` | Not shipped with pstack. Skip the step, or use the project's own verification harness. |
| Grok Bot and `/make-bot-ui` | Omitted from this edition. There is no webhook routine or sender key. Use the GitHub copy of the skill only as a reference. |
| A built-in PR tool | Use the forge command that the step gives, such as `gh pr create`. That is not a skip, so write no line. |
| `origin pr` | Optional. Use it when the `origin` CLI is installed and the repository resolves; otherwise fall back to `gh` and record the fallback. |

## Behavior notes

- OpenCode appends the user's arguments to a command template. The generated native commands tell the model to load the skill with the `skill` tool. The plugin commands attach the skill directly through the session prompt API.
- Hidden skills stay loadable by id. `disable-model-invocation: true` maps to `autoinvoke: false`, so the skill does not appear as an automatic choice but still works when a command or another skill names it.
- Prefer the `question` tool only for genuine product or preference calls. If an answer is observable by running something, run it instead.
- Keep each subagent's brief self-contained. OpenCode subagents do not inherit the parent's conversation unless you put the relevant context in the prompt.
- Skill ids are the unprefixed leaf names (`architect`, `poteto-mode`), not `pstack/architect`. A user skill with the same id collides with the pstack skill in either layout. Check for the id before install, and rename the user skill or remove pstack if they conflict.
- Check the installed layout before promising a path. The plugin tree uses `skills/pstack/<id>`, while the native install uses the same relative folder under the OpenCode config directory.
