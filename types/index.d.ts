export type SessionTitle = string | null

declare module 'claude-code' {
  interface PluginState {
    'session-namer': { title: SessionTitle; isReminded: boolean }
  }
}
