/** What one person said, before the other one spoke. */
export interface Turn {
  isAgent: boolean;
  text: string;
}

export interface Heard {
  turns: Turn[];
  /** These words were written down on another day. */
  isSaved?: boolean;
}

/** A pitch recorded or typed on this page holds nobody but the agent. */
export const agentAlone = (text: string): Turn[] => [{ isAgent: true, text }];

export const joinWords = (turns: Turn[]): string =>
  turns.map(({ text }) => text).join(" ");
