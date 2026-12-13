import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { SessionTitle } from '../types'

const TOOL = 'set_session_name'
const TOOL_ID = `mcp__session-namer__${TOOL}`
const MAX_LENGTH = 80

const title = atom({ plugin: 'session-namer', key: 'title' } as const, null as SessionTitle)
const isReminded = atom({ plugin: 'session-namer', key: 'isReminded' } as const, false)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.tool.register({
      name: TOOL,
      title: 'Set session name',
      isDeferred: false,
      description:
        'Sets the name of this Claude Code session, as /rename does. There is no hurry: call it only when you are sure what the session is about, which can take several turns. If the session has no name yet, it runs without a prompt. When the session already has a name, the person must approve the new one. Use a short name of 2 to 6 words that says what the work is.',
      inputSchema: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: `The new session name, at most ${MAX_LENGTH} characters`,
          },
        },
        required: ['name'],
        additionalProperties: false,
      },
    })

    return next(e)
  })

  on('classic.SessionStart', async ($, e, next) => {
    await update($, title, () => e.session_title ?? null)

    return next(e)
  })

  on('classic.UserPromptSubmit', async ($, e, next) => {
    await update($, title, () => e.session_title ?? null)
    const result = await next(e)

    if (filled(e.session_title) || (await read($, isReminded))) {
      return result
    }

    await update($, isReminded, () => true)

    return {
      ...result,
      additionalContext: [
        ...(result.additionalContext ?? []),
        `This session has no name yet. There is no hurry: when you are sure what the work is about, call ${TOOL} with a short name for it.`,
      ],
    }
  })

  on('command.run', { command: 'rename' }, async ($, e, next) => {
    const ran = await next(e)
    const name = e.args.trim()

    if (filled(name)) {
      await update($, title, () => name)
    }

    return ran
  })

  on('tool.check', { tool: TOOL_ID }, async ($, e, next) => {
    const current = await read($, title)

    if (current === null) {
      return { decision: 'allow' }
    }

    const name = (e.input as { name?: unknown }).name

    return {
      decision: 'ask',
      reason: `Rename this session from "${current}" to "${String(name)}"?`,
    }
  }).catch(($, e, next) =>
    next.called ? next(e) : { decision: 'ask', reason: 'Set the session name?' },
  )

  on('tool.run', { tool: TOOL_ID }, async ($, e) => {
    const name = typeof e.name === 'string' ? e.name.replace(/\s+/g, ' ').trim() : ''

    if (!filled(name) || name.length > MAX_LENGTH) {
      return { deny: `The name must be 1 to ${MAX_LENGTH} characters.` }
    }

    await update($, title, () => name)
    // A command run from a hook the turn waits on is refused, so queue it from a timer.
    $.clock.after(0, () => void $.command.run({ command: 'rename', args: name }))

    return {
      result: { name },
      content: [{ type: 'text', text: `The session is named "${name}" when this turn ends.` }],
    }
  })
}

const filled = (text: string | undefined): text is string => (text ?? '').trim() !== ''
