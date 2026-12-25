import type { ResultText } from "./ResultText";

export const english: ResultText = {
  language: "Language",
  noPromises: "We heard no promises about the policy.",
  nothingAgainst: "The paper does not disagree with anything we heard.",
  onlyOneAgainst: "The paper disagrees with the one promise we heard.",
  against: (count, total) =>
    `The paper disagrees with ${count} of ${total} promises.`,
  readTranscript: "Read everything we heard",
  tryAnother: "Try another pitch",
  comparison: "Each promise next to the policy",
  agentSaid: "The agent said",
  paperSays: "The paper says",
  verdicts: {
    matches: "The paper agrees",
    contradicts: "The paper disagrees",
    not_in_paper: "Not in the paper",
    not_sure: "We are not sure",
  },
  translating: "Translating…",
  askInWriting: "The policy never mentions this. Ask for it in writing.",
  readYourself:
    "We could not match this with confidence. Read the policy yourself.",
  page: (page) => `Page ${page}`,
  unmentionedTitle: "Nobody told you this",
  unmentionedHelp:
    "These lines are in the policy, but we did not hear them in the pitch.",
  listen: "Listen",
  preparing: "Preparing the voice",
  voice: "The result, read aloud",
  readAlong: "Read what it says",
  toFormal: "Hear it in formal words",
  toEveryday: "Hear it in everyday words",
  writeTitle: "Now ask for it in writing",
  writeHelp:
    "Get a polite message that asks the agent to confirm what the policy does not back. You send it yourself.",
  write: "Write the message",
  writing: "Writing",
  emptyDraft: "Your message will appear here.",
  editDraft: "Read it, and change anything you like",
  openWhatsApp: "Open in WhatsApp",
  copy: "Copy it instead",
  copied: "Copied",
  copyBlocked: "Copying is blocked. Select the text instead.",
  messageOpening: "Hello, you told me these things about the policy:",
  messageRequest:
    "Please confirm each one in writing, and tell me which page of the policy says it.",
  messageClosing: "I will sign only after that.",
};
