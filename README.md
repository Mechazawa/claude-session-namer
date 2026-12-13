# session-namer

A Claude Code mod that lets Claude name its own session.

The mod adds the tool `set_session_name`. Claude calls it with a short name, and the mod runs the built-in `/rename` with that name when the turn ends.

- If the session has no name, the tool runs without a prompt. The first prompt of an unnamed session also tells Claude to give it a name when Claude is sure what the work is about. Claude does not have to do this at once.
- If the session has a name, Claude Code asks you to approve the new name first.

A rename that you do yourself with `/rename <name>` counts as a name.

## Install

At the prompt of a terminal session:

```
/plugin install session-namer --marketplace Mechazawa/claude-session-namer
```

Type `y` to add the marketplace, then select a scope.

From a shell:

```
claude plugin install session-namer --marketplace Mechazawa/claude-session-namer
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `Mechazawa/claude-session-namer`, then Add plugin.

## Develop

```
claude --plugin-dir .
claude plugin validate .
claude plugin test .
```

## License

[Unlicense](LICENSE): public domain.
