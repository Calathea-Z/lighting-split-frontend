export const TERMINAL = new Set(['Success', 'Partial', 'Failed', 'Parsed']);
export const isTerminal = (s?: string) => !!s && TERMINAL.has(s);
