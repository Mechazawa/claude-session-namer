# Notes for agents

- Check with `claude plugin validate .` and `claude plugin test .`. The validator also type-checks `tests/`.
- `$.command.run` rejects inside a hook that the turn waits on (`tool.run` is one). Queue it from `$.clock.after` instead.
- `types/index.d.ts` must export at least one type, so that `declare module 'claude-code'` augments the module. A bare `export {}` is refused.
- The tool is listed to the model as `mcp__session-namer__set_session_name`. Hooks on `tool.check` and `tool.run` match that full name.
- The current name comes from `session_title` on the classic `SessionStart` and `UserPromptSubmit` events, and from `/rename` runs.
- The naming reminder goes with the first prompt of an unnamed session only (`isReminded` in `$.state`).
