import { expect, test } from 'claude-code/testing'

const TOOL = 'mcp__session-namer__set_session_name'

test('an unnamed session takes a name without asking', async ($, on) => {
  on('tool.check', () => ({ decision: 'ask' as const }))

  const verdict = await $.tool.check({ tool: TOOL, input: { name: 'Session namer mod' } })

  expect(verdict.decision).toBe('allow')
})

test('a named session asks before it is renamed', async ($, on) => {
  on('tool.check', () => ({ decision: 'allow' as const }))
  on('command.run', () => ({ text: '' }))

  await $.command.run({
    command: 'rename',
    args: 'Old name',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })
  const verdict = await $.tool.check({ tool: TOOL, input: { name: 'New name' } })

  expect(verdict.decision).toBe('ask')
  expect(verdict.reason).toBe('Rename this session from "Old name" to "New name"?')
})
