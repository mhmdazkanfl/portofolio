# pstack model configuration for OpenCode. One line per role. Delete a line to fall back to the skill default.

# Scope: pstack subagent roles in this project only. These preferences do not change the primary model or apply to unrelated tasks.

# Values are `provider/model#variant`, or `inherit-parent` / `auto` for the parent chat model. Alias entries in a panel list still count toward its fan-out.

# budget: small (medium)

feature, refactoring: inherit-parent
bug-fix: inherit-parent
perf-issue: inherit-parent
hillclimb: inherit-parent
judgment and prose: inherit-parent
hardest tasks: inherit-parent
how explorer: inherit-parent
how explainer: inherit-parent
why investigators: inherit-parent
why synthesizer: inherit-parent
reflect tooling: inherit-parent
reflect judgment, divergent, synthesizer: inherit-parent
arena runners: inherit-parent, inherit-parent
arena cross-judge pool: inherit-parent, inherit-parent
swarm workers: inherit-parent
architect runners: inherit-parent, inherit-parent
interrogate reviewers: inherit-parent, inherit-parent
