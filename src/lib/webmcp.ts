import { createAgent, registerTools, type AgentAction } from '@ui-sdk/react/agent';

const DESTRUCTIVE_ACTION_PATTERN = /\b(delete|remove|revoke|sign out|reset cache|restore demo)\b/i;

const allowBrowserAgentAction = (action: AgentAction): boolean => {
  if (action.confirm) return false;
  const label = action.label || '';
  const argText = action.args.map((a) => (typeof a === 'string' ? a : '')).join(' ');
  if (DESTRUCTIVE_ACTION_PATTERN.test(label) || DESTRUCTIVE_ACTION_PATTERN.test(argText)) {
    return false;
  }
  return true;
};

let initialized = false;
let cleanupWebMcp: (() => void) | null = null;

declare global {
  interface Window {
    __mornigamiAgent?: ReturnType<typeof createAgent>;
  }
}

export function hasBrowserWebMcp(): boolean {
  return (
    typeof document !== 'undefined' &&
    'modelContext' in document &&
    Boolean((document as Document & { modelContext?: unknown }).modelContext)
  );
}

/**
 * Connects mounted @ui-sdk/react components to the browser WebMCP bridge
 * before React renders. Refuses destructive actions by default.
 */
export function initWebMcp(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const agent = createAgent({ allow: allowBrowserAgentAction });
  cleanupWebMcp = registerTools(agent, { allow: allowBrowserAgentAction });

  if (import.meta.env.DEV) {
    window.__mornigamiAgent = agent;
  }
}

export function disposeWebMcp(): void {
  cleanupWebMcp?.();
  cleanupWebMcp = null;
  initialized = false;
}
