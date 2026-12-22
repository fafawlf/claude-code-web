export type PermissionMode = 'default' | 'acceptEdits' | 'plan' | 'bypassPermissions';
export type SessionRuntimeStatus = 'idle' | 'running' | 'waiting_permission' | 'waiting_plan' | 'error' | 'closed';
export type AgentProviderId = 'claude' | 'codex';
export type ClaudeAuthMode = 'account' | 'api';

export const DEFAULT_NODE_ID = 'local';
export const DEFAULT_AGENT_PROVIDER: AgentProviderId = 'claude';
export const DEFAULT_CLAUDE_MODEL = 'claude-opus-5-5';

export type ActiveToolInfo = {
  toolUseId: string;
  name: string;
  startedAt: number;
  inputSummary?: string;
};

export type SessionStateSnapshot = {
  sessionId: string;
  nodeId: string;
  nodeLabel?: string;
  provider: AgentProviderId;
  providerSessionId?: string;
  claudeSessionId?: string;
  cwd: string;
  model?: string;
  claudeAuthMode?: ClaudeAuthMode;
  permissionMode: PermissionMode;
  runtimeStatus: SessionRuntimeStatus;
  attachedCount: number;
  lastEventId: number;
  lastEventAt: number;
  activeTool?: ActiveToolInfo;
  tokensIn: number;
  tokensOut: number;
  cost?: number;
  viewerMode?: boolean;
};

export type ClaudeAuthInfo = {
  source: 'api' | 'account' | 'none' | 'unknown';
  plan?: 'max' | 'pro' | 'unknown';
  label: string;
  detail?: string;
  apiFallbackAvailable?: boolean;
};

export type CodexAuthInfo = {
  source: 'chatgpt' | 'api' | 'none' | 'unknown';
  plan?: 'pro' | 'unknown';
  label: string;
  detail?: string;
};

export type ClaudeExecutableInfo = {
  source: 'env' | 'path' | 'bundled' | 'missing';
  label: string;
  path?: string;
  detail?: string;
};

export type CodexExecutableInfo = {
  source: 'env' | 'path' | 'missing';
  label: string;
  path?: string;
  detail?: string;
  defaultModel?: string;
};

export type NodeInfo = {
  id: string;
  label: string;
  kind: 'local' | 'ssh';
  defaultCwd: string;
  providers: AgentProviderId[];
  connected?: boolean;
};

export type ServerRuntimeInfo = {
  host?: string;
  port?: number;
  platform: string;
  arch: string;
  node: string;
};

export type ServerInfo = {
  cwd: string;
  home: string;
  node?: NodeInfo;
  auth: ClaudeAuthInfo;
  codexAuth?: CodexAuthInfo;
  claude?: ClaudeExecutableInfo;
  codex?: CodexExecutableInfo;
  server?: ServerRuntimeInfo;
};

export type AuthMode = 'token' | 'feishu';

export type MeInfo = {
  authMode: AuthMode;
  user: {
    name: string;
    email: string;
    slug: string;
    role: 'admin' | 'user';
    avatarUrl?: string;
    workspaceRoot: string;
  };
};

export type UsageWindow = {
  utilization?: number;
  resetsAt?: string;
};

export type UsageResponse = {
  shared: {
    available: boolean;
    reason?: string;
    stale?: boolean;
    temporary?: boolean;
    plan?: string;
    fiveHour?: UsageWindow;
    sevenDay?: UsageWindow;
    sevenDayOpus?: UsageWindow;
    fetchedAt?: number;
  };
  perUser: Array<{
    slug: string;
    name: string;
    tokensIn: number;
    tokensOut: number;
    cacheRead: number;
    cacheCreate: number;
    sessions: number;
  }>;
};

export type AdminUsersResponse = {
  users: Array<{
    openId: string;
    email: string;
    name: string;
    slug: string;
    role: 'admin' | 'user';
    createdAt: number;
    lastLoginAt: number;
    disabled: boolean;
  }>;
  allowlist: string[];
  adminEmails?: string[];
  allowedDomains?: string[];
  trustAllFeishu?: boolean;
};

// Client → server
export type ClientHello = { type: 'hello'; attachId?: string; nodeId?: string; provider?: AgentProviderId; sessionId?: string; resumeClaudeId?: string; cwd?: string; model?: string; claudeAuthMode?: ClaudeAuthMode; permissionMode?: PermissionMode; lastEventId?: number; viewerMode?: boolean };
export type ClientAttachmentScope = { attachId?: string; sessionId?: string };
export type ClientUserMessage = ClientAttachmentScope & { type: 'user'; text: string };
export type ClientPermissionResponse = ClientAttachmentScope & { type: 'permission_response'; reqId: string; decision: 'allow' | 'deny'; scope?: 'once' | 'session' };
export type ClientPlanResponse = ClientAttachmentScope & { type: 'plan_response'; reqId: string; decision: 'approve' | 'reject' };
export type ClientInterrupt = ClientAttachmentScope & { type: 'interrupt' };
export type ClientSetModel = ClientAttachmentScope & { type: 'set_model'; model: string };
export type ClientSetClaudeAuthMode = ClientAttachmentScope & { type: 'set_claude_auth_mode'; mode: ClaudeAuthMode };
export type ClientSetMode = ClientAttachmentScope & { type: 'set_permission_mode'; mode: PermissionMode };
export type ClientRefreshHistory = ClientAttachmentScope & { type: 'refresh_history' };
export type ClientSessionClose = ClientAttachmentScope & { type: 'session_close'; sessionId: string };
export type ClientListSessions = { type: 'list_sessions' };
export type ClientMessage = ClientHello | ClientUserMessage | ClientPermissionResponse | ClientPlanResponse | ClientInterrupt | ClientSetModel | ClientSetClaudeAuthMode | ClientSetMode | ClientRefreshHistory | ClientSessionClose | ClientListSessions;

// Server → client. Attachment scope is optional so a new web bundle can still
// talk to an older server during a rolling deploy. When present, the client
// must reject frames from an attachment/session it is no longer displaying.
export type ServerAttachmentScope = { attachId?: string; sessionId?: string };
export type ReplayMode = 'full' | 'delta';
export type HistoryStatus = 'loading' | 'ready' | 'error';
export type ServerReady = ServerAttachmentScope & { type: 'ready'; state: SessionStateSnapshot; replayMode?: ReplayMode; historyStatus?: HistoryStatus; historyTruncated?: boolean };
export type ServerSdkEvent = ServerAttachmentScope & { type: 'sdk_event'; id: number; event: SdkEvent };
export type ServerSdkEventBatch = ServerAttachmentScope & { type: 'sdk_events_batch'; events: Array<{ id: number; event: SdkEvent }>; replayComplete?: boolean; historyStatus?: HistoryStatus; historyTruncated?: boolean };
export type ServerPermissionRequest = ServerAttachmentScope & { type: 'permission_request'; reqId: string; toolName: string; toolUseId?: string; input: Record<string, unknown>; title?: string; displayName?: string; description?: string };
export type ServerPlanProposed = ServerAttachmentScope & { type: 'plan_proposed'; reqId: string; plan: string };
export type PendingControl =
  | ({ kind: 'permission' } & Omit<ServerPermissionRequest, 'type'>)
  | ({ kind: 'plan' } & Omit<ServerPlanProposed, 'type'>);
export type ServerPendingControl = ServerAttachmentScope & { type: 'pending_control'; sessionId: string; control: PendingControl };
export type ServerSessionsUpdate = { type: 'sessions_update'; sessions: SessionStateSnapshot[] };
export type ServerStateUpdate = ServerAttachmentScope & { type: 'state_update'; state: Partial<SessionStateSnapshot> };
export type ServerHeartbeat = ServerAttachmentScope & { type: 'heartbeat'; now: number; session?: SessionStateSnapshot; noActivityMs?: number };
export type ServerError = ServerAttachmentScope & { type: 'error'; message: string };
export type ServerMessage = ServerReady | ServerSdkEvent | ServerSdkEventBatch | ServerPermissionRequest | ServerPlanProposed | ServerPendingControl | ServerSessionsUpdate | ServerStateUpdate | ServerHeartbeat | ServerError;

export type SdkEvent = {
  type: string;
  subtype?: string;
  session_id?: string;
  message?: {
    role?: string;
    content?: Array<
      | { type: 'text'; text: string }
      | { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> }
      | { type: 'tool_result'; tool_use_id: string; content?: unknown; is_error?: boolean }
      | { type: 'thinking'; thinking?: string }
      | { type: string; [k: string]: unknown }
    >;
    usage?: { input_tokens?: number; output_tokens?: number };
    model?: string;
  };
  [k: string]: unknown;
};

export type ChatItem =
  | { kind: 'user'; id: string; text: string; optimistic?: boolean }
  | { kind: 'assistant_text'; id: string; text: string; streamed?: boolean }
  | { kind: 'thinking'; id: string; text: string }
  | { kind: 'tool_use'; id: string; toolUseId: string; name: string; input: Record<string, unknown>; result?: { content: string; isError: boolean } }
  | { kind: 'system'; id: string; text: string; level: 'info' | 'error' };

export type StoredSession = {
  sessionId: string;
  summary?: string;
  customTitle?: string;
  firstPrompt?: string;
  lastModified: number;
  gitBranch?: string;
};

// Models exposed in the UI. Labels are stable display names; ids map to SDK model strings.
export const MODEL_OPTIONS = [
  { id: DEFAULT_CLAUDE_MODEL, label: 'Opus 5.5', hint: 'agentic coding and knowledge work' },
  { id: 'claude-opus-5-6', label: 'Opus 5.6', hint: 'coding, analysis and design' },
  { id: 'claude-opus-4-8', label: 'Opus 4.8', hint: 'previous Opus model' },
  { id: 'claude-fable-5-2', label: 'Fable 5.2', hint: 'reasoning and long-horizon agentic work' },
  { id: 'claude-fable-5-1', label: 'Fable 5.1', hint: 'previous Fable model' },
  { id: 'claude-fable-5', label: 'Fable 5', hint: 'previous Fable model' },
  { id: 'claude-sonnet-5', label: 'Sonnet 5', hint: 'fast frontier model' },
  { id: 'claude-sonnet-4-6', label: 'Sonnet 4.6', hint: 'balanced' },
  { id: 'claude-haiku-4-5', label: 'Haiku 4.5', hint: 'fastest' },
] as const;

export const CODEX_MODEL_OPTIONS = [
  { id: 'gpt-5.5', label: 'GPT-5.5', hint: 'frontier coding' },
  { id: 'gpt-5.4', label: 'GPT-5.4', hint: 'newer reasoning' },
  { id: 'gpt-5.3-codex', label: 'GPT-5.3 Codex', hint: 'Codex-optimized' },
  { id: 'gpt-5.2', label: 'GPT-5.2', hint: 'general agent' },
] as const;

export function modelOptionsForProvider(provider: AgentProviderId | undefined) {
  return provider === 'codex' ? CODEX_MODEL_OPTIONS : MODEL_OPTIONS;
}

export function defaultModelForProvider(provider: AgentProviderId | undefined): string | undefined {
  return provider === 'codex' ? undefined : DEFAULT_CLAUDE_MODEL;
}

export function providerLabel(provider: AgentProviderId | undefined): string {
  switch (provider) {
    case 'codex': return 'Codex';
    case 'claude':
    default: return 'Claude Code';
  }
}

export function defaultModelLabel(provider: AgentProviderId | undefined): string {
  return provider === 'codex' ? 'Codex default' : 'Opus 5.5';
}

export function modelLabel(provider: AgentProviderId | undefined, model?: string, fallbackModel?: string): string {
  const effective = model ?? fallbackModel ?? defaultModelForProvider(provider);
  if (!effective) return defaultModelLabel(provider);
  return modelOptionsForProvider(provider).find((m) => effective.startsWith(m.id))?.label ?? effective;
}

// Shift+Tab cycles only through the three non-dangerous modes. bypass is
// available from the command palette / slash command but NOT via
// accidental Tab-cycling, because it auto-approves Bash too.
export const MODE_ORDER: PermissionMode[] = ['default', 'acceptEdits', 'plan'];

export function modeLabel(m: PermissionMode): string {
  switch (m) {
    case 'default': return 'default';
    case 'acceptEdits': return 'auto-accept edits';
    case 'plan': return 'plan mode';
    case 'bypassPermissions': return 'bypass permissions';
  }
}

export function modeHint(m: PermissionMode): string {
  switch (m) {
    case 'default': return 'prompt before each tool';
    case 'acceptEdits': return 'auto-allow file edits · Bash still prompts';
    case 'plan': return 'read-only · propose a plan first';
    case 'bypassPermissions': return 'auto-allow EVERYTHING including Bash';
  }
}
