---
name: reflect
description: Spawn three parallel review subagents over the active transcript, surface learnings, and route each to a concrete edit on an existing skill. Use when the user says reflect.
disable-model-invocation: true
---

# Reflect

In OpenCode, read the OpenCode adapter (`docs/harness/opencode.md` in the pstack install) once per session before you follow this skill. It maps any remaining Cursor name.

Mine the current conversation for durable learnings, then route them into skill edits.

Invoke when the user says "reflect" or "/pstack/reflect". Skip when the conversation is trivial, off-topic, or already covered by an existing skill the parent followed correctly. One-offs are not learnings.

## 1. Locate the active transcript

Before fanning out, find this conversation in OpenCode's session store. Run `opencode session list -n 20 --format json`, keep the entries whose `directory` matches the active workspace, and identify the current session by its title, timestamps, and opening message. Export it with `opencode session export <session-id>`. The export is JSON; read the opening user message to confirm the match. Subagent sessions also appear in the list and can be exported by id. If none matches, pass a tight digest of the session instead.

## 2. Spawn three reviewers in parallel

One message, three `subagent` calls with `agent: "general"` (agent mode). Reviewers need MCP access to look up the tickets, chat threads, and observability traces the session references. The `explore` agent strips MCPs, so do not use it here.

Each reviewer and the synthesizer name a role line in the `pstack-models.md` rule and a default. Set `model` to that line's value, or to the default if the rule or the line is missing. Leave `model` unset when the value is `auto` or `inherit-parent`. If the subagent tool rejects a slug, use the default and say so. If it rejects the default, use the closest valid slug of the same family from its error message. Pick each subagent's reasoning level and fast or standard speed for the job, per the Subagents section of the **poteto-mode** skill.

| Lens | Role line | Default `model` | Prompt template |
|---|---|---|---|
| Judgment | `reflect judgment, divergent, synthesizer` | `opencode/claude-opus-5-5#xhigh` | `references/judgment-reviewer.md` |
| Tooling | `reflect tooling` | `opencode/grok-4.7#xhigh` | `references/tooling-reviewer.md` |
| Divergent | `reflect judgment, divergent, synthesizer` | `opencode/claude-opus-5-5#xhigh` | `references/divergent-reviewer.md` |

Pass each template verbatim, substituting the transcript path or digest where marked. Reviewers return findings in the `subagent` response body.

## 3. Synthesize

One `subagent` call with `agent: "general"`, `model` from the `reflect judgment, divergent, synthesizer` line (default `opencode/claude-opus-5-5#xhigh`), and agent mode. It spot-verifies citations through MCP; the `explore` agent strips MCPs, so do not use it here. Pass `references/synthesizer.md` verbatim, with each reviewer's full output inlined where marked. It returns an Accepted / Rejected / Backlog list.

## 4. Structural enforcement check

Move any Accepted item that a lint rule, script, metadata flag, or runtime check would enforce more reliably to Backlog. See the **encode-lessons-in-structure** principle skill.

## 5. Apply

Present the synthesizer's full Accepted / Rejected / Backlog output and wait for explicit approval before applying any Accepted edit. The user picks the subset and may redirect routings. Skill changes affect every future agent in the org. Do not auto-apply.

File each Backlog item to your team's devex or backlog tracker without waiting. Only the Accepted list waits for approval.

Never edit a skill under a package cache. Before approval, show its destination, `.opencode/skills/<skill>/` or `~/.config/opencode/skills/<skill>/`. After approval, copy the skill folder there and edit the copy. Never open a PR or push.

Follow each approved row's Routing exactly:

- Trivial existing-skill edit (a one-line bullet, a tightened sentence, a stale fact corrected): the parent does it directly.
- Substantive existing-skill edit (a new section, a new pattern table, more than ~10 lines): author the skill directly: write `SKILL.md` with YAML frontmatter and iterate until the description and body are right.
- `tune description: <skill path>` (the skill exists but didn't trigger when it should have): rewrite the description and test it against realistic prompts.
- `new skill: <kebab-name>`: create the skill directly at `.opencode/skills/<kebab-name>/SKILL.md`. Do not invent the shape ad hoc.

If your environment ships a SKILL.md validator, run it on every touched skill before declaring done.

## 6. Summarize for the user

Short list, no preamble:

- Edits applied: `<skill path>`. What changed, one line each.
- New skills created: `<skill path>`. One line each (rare).
- Backlog filed to the devex tracker: `<issue title>` (`<tags>`). One line each.
- Dropped: one line per rejected finding + reason from the synthesizer.
