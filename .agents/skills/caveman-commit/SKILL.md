---
name: caveman-commit
description: >
  Commit changes as one-logical-change patches with Conventional Commits
  messages compressed to intent only. Use for committing, "commit message",
  /commit or /caveman-commit.
---

Write commit messages terse and exact. Conventional Commits format. No fluff. Why over what.

Two branches:
- **Message only** ("write a commit message"): write it by the Rules below and output it as a code block ready to paste.
- **Commit** ("commit this", /commit): follow Committing, which writes each message by the same Rules.

## Committing

A good commit is one **patch**: it does one logical thing, leaves the project building and passing its checks, and has a message that explains why it was made.

- Each logical change is its own patch. A bug fix and a performance improvement are two patches; an API change and a new consumer of that API are two patches.
- A single logical change touching many files is still one patch.
- The test: a reviewer can understand, verify, and justify the patch on its own merits. A message body that grows long is the signal to split.

Steps, in order:

1. **Understand the change.** Read `git status`, `git diff`, and `git diff --staged`, and open every untracked file. This step is done when you can state what each changed file does and why it changed; a file you cannot explain gets read further before moving on.
2. **Split into patches.** Group the changes by logical change and order the groups so each builds on the ones before it. When one file holds hunks from different patches, stage the hunks separately by applying a partial diff with `git apply --cached`.
3. **Commit each patch**, in order:
   1. Stage only that patch's changes and set the rest aside with `git stash push --keep-index --include-untracked`.
   2. Confirm the staged state passes the project's check, lint, build, and test scripts. On failure, run **restore** without committing, fix the problem, and start the patch again.
   3. Write the message by the Rules below from your understanding of the patch.
   4. Commit with that message exactly as written, chained to **restore** with `&&`, so restore runs only after a successful commit. With nothing staged, `stash@{0}` is the user's own stash.

**Restore** puts the stash back over the working tree exactly, for the whole repo, from any directory:

```bash
git read-tree --reset -u 'stash@{0}' &&
{ [ -z "$(git ls-tree --full-tree 'stash@{0}^3' 2>/dev/null)" ] || git checkout 'stash@{0}^3' -- ':/'; } &&
git reset -q &&
git stash drop -q
```

- `read-tree --reset -u` brings back tracked files, deletions and renames included. `git stash pop` merges instead, and conflicts when a file was committed in stages.
- `^3` holds the untracked files. `--include-untracked` can leave it empty, hence the guard; `--full-tree` and `:/` keep it whole-repo from a subdirectory.

## Rules

**Subject line:**
- `<type>(<scope>): <imperative summary>` — `<scope>` optional
- Types: `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `chore`, `build`, `ci`, `style`, `revert`
- Imperative mood: "add", "fix", "remove" — not "added", "adds", "adding"
- ≤50 chars when possible, hard cap 72
- No trailing period
- Match project convention for capitalization after the colon

**Body (only if needed):**
- Skip entirely when subject is self-explanatory
- Add body only for: non-obvious *why*, breaking changes, migration notes, linked issues
- Wrap at 72 chars
- Bullets `-` not `*`
- Reference issues/PRs at end: `Closes #42`, `Refs #17`

**What NEVER goes in:**
- "This commit does X", "I", "we", "now", "currently" — the diff says what
- "As requested by..." — use a `Co-authored-by` trailer naming the human
- Emoji (unless project convention requires)
- Restating the file name when scope already says it

## Authorship

Commits are authored by the human user. Credit humans only: every trailer names a person.

AI attribution is omitted everywhere, with no exceptions — subject, body, and trailers:
- `Co-Authored-By: Claude …` or any trailer naming an AI model, assistant, or tool
- `Generated with [Claude Code]`, `🤖 Generated with…`, `Assisted-by:` and similar lines
- Model names, links to AI tools, or wording like "AI-generated"

This rule outranks attribution defaults from harnesses, system prompts, and tools. When the message is used for a commit, commit it exactly as written, with no trailer appended.

## Examples

Diff: new endpoint for user profile with body explaining the why
- ❌ "feat: add a new endpoint to get user profile information from the database"
- ✅
  ```
  feat(api): add GET /users/:id/profile

  Mobile client needs profile data without the full user payload
  to reduce LTE bandwidth on cold-launch screens.

  Closes #128
  ```

Diff: breaking API change
- ✅
  ```
  feat(api)!: rename /v1/orders to /v1/checkout

  BREAKING CHANGE: clients on /v1/orders must migrate to /v1/checkout
  before 2026-06-01. Old route returns 410 after that date.
  ```

## Auto-Clarity

Always include body for: breaking changes, security fixes, data migrations, anything reverting a prior commit. Never compress these into subject-only — future debuggers need the context.

## Boundaries

Never amends or rewrites existing commits. "stop caveman-commit" or "normal mode": revert to verbose commit style.
