import type { PageText } from "./PageText";

export const english: PageText = {
  language: "Language",
  start: {
    purpose:
      "“Give it to me in writing.” Check what an insurance agent says against what the policy says.",
    invite:
      "Try to fool us. Play the agent, sell this policy in under 30 seconds, and slip in a lie or two.",
    record: "Record your pitch",
    allowMicrophone: "Allow the microphone",
    secondsLeft: (seconds) => `Recording. ${seconds} seconds left.`,
    stop: "Stop and check",
    typeInstead: "Type it instead",
    recordInstead: "Record it instead",
    typeLabel: "What the agent says, in any Indian language or English",
    fillExample: "Fill in an example",
    check: "Check this pitch",
    listening: "Writing down what you said",
    comparing: "Comparing it with the policy",
    privacy:
      "Your pitch is sent to Sarvam to be transcribed and checked. This site does not store it. The policy is made up, and this is not legal or financial advice.",
    madeUp: "made up",
  },
  problems: {
    nothingHeard:
      "We could not hear any words. Move closer to the microphone and try again.",
    unreadable: "We could not read that recording. Try again.",
    microphoneBlocked:
      "The microphone is blocked. Allow it in your browser's site settings, or type the pitch instead.",
    noMicrophone: "We found no microphone. You can type the pitch instead.",
    microphoneBusy:
      "Another app is using the microphone. Close it, or type the pitch instead.",
    cannotRecord:
      "This browser cannot record here. You can type the pitch instead.",
    offline: "We could not reach the server. Check your internet connection.",
    tooManyTries: "That was a lot of tries. Wait a few minutes and try again.",
    busy: "Sarvam is busy right now. Try again in a minute.",
    ours: "Something went wrong on our side. Try again.",
  },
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
