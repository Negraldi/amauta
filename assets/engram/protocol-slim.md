## Memory

Persistent memory is the `engram` MCP server (tools `mem_*`); it survives sessions and compaction.

- Resolve the project once when memory is needed; call `mem_current_project` only if unknown, then reuse the project. If it cannot be resolved, skip reads instead of guessing.
- Save with `mem_save` right after a decision, bugfix, discovery, convention or config change. Use `type` = `decision` | `bugfix` | `discovery` | `convention` | `config`, a short title, and a stable `topic_key` for anything that evolves (same key updates the entry). Do not save what the repo, git history or code already shows, secrets, or transient chatter.
- If past work is missing from context and project notes, use scoped `mem_context` or `mem_search`, then `mem_get_observation` if the full text is needed.
- At meaningful feature or session closure, use `mem_session_summary` (goal, outcome, next step), not on routine replies.
- Memory is bookkeeping, never the reply: save first, then end the turn with the complete user-facing answer. If a memory call fails, answer anyway.
