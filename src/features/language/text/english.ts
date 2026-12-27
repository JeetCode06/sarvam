import type { PageText } from "./PageText";

export const english: PageText = {
  language: "Language",
  start: {
    purpose:
      "“Give it to me in writing.” Check what an insurance agent says against what the policy says.",
    invite:
      "Try to fool us. Play the agent, sell this policy in under 30 seconds, and slip in a lie or two.",
    record: "Speak and record",
    allowMicrophone: "Allow the microphone",
    secondsLeft: (seconds) => `Recording. ${seconds} seconds left.`,
    stop: "Stop and check",
    typeInstead: "Type it instead",
    recordInstead: "Record it instead",
    typeLabel: "What the agent says, in any Indian language or English",
    fillExample: "Fill in an example",
    check: "Check this",
    listening: "Writing down what you said",
    comparing: "Comparing it with the policy",
    privacy:
      "What you give us is sent to Sarvam to be transcribed and checked. This site does not store it. This is not legal or financial advice.",
    madeUp: "made up",
  },
  modes: { demo: "Demo", own: "Your own policy" },
  choices: {
    demo: {
      title: "See the demo",
      help: "A made-up policy and a sales call are ready. Listen, read, and see what we catch.",
      open: "Open the demo",
    },
    own: {
      title: "Check your own policy",
      help: "Upload your policy, then a recording of the agent. You can also say or type what the agent told you.",
      open: "Use my own policy",
    },
  },
  demo: {
    title: "A sales call, ready to check",
    help: "The agent is selling the policy on this page. Listen first, then let us check what he said.",
    kinds: { life: "Life insurance", health: "Health insurance" },
    call: "The sales call",
    check: "Check this call",
    readPolicy: "Read the full policy (PDF)",
  },
  own: {
    title: "What did the agent say?",
    policyFirst: "Add your policy first. Then tell us what the agent said.",
  },
  call: {
    title: "Have a recording of the agent?",
    help: "Upload it, up to 8 minutes. Use only a conversation you were part of. Sarvam may keep it for up to 45 days.",
    choose: "Choose a recording",
    sorting: "Working out who said what",
    agent: "Agent",
    customer: "Customer",
  },
  upload: {
    title: "Check your own policy",
    help: "Upload the PDF or photos of your life or health policy, up to 8 pages. The Customer Information Sheet that comes with every policy is enough.",
    cover:
      "Cover names, phone numbers and policy numbers first. Sarvam reads the file and may keep it for up to 45 days. This site does not store it.",
    choose: "Choose a PDF or photos",
    reading: "Reading your policy",
    compare: "This is what we read. Compare it with your paper.",
    download: "No policy at hand? Download a sample",
  },
  policyLines: {
    plan: {
      market_linked:
        "This is a unit-linked life insurance plan. Your money is invested in the market. It is not a bank deposit.",
      savings:
        "This is a life insurance savings plan. It is not a bank deposit.",
      term: "This is a term insurance plan. It pays your family if you die while the policy runs.",
      health:
        "This is a health insurance plan. It pays for treatment. It is not a savings plan.",
    },
    returns: {
      market:
        "Returns depend on the market and are not guaranteed. You can lose money.",
      bonus: "Bonuses depend on the insurer's profits and are not guaranteed.",
      guaranteed: "The amounts written in the policy are guaranteed.",
    },
    premium: {
      yearly: "Yearly premium: ₹#.",
      half_yearly: "Premium every 6 months: ₹#.",
      quarterly: "Premium every 3 months: ₹#.",
      monthly: "Monthly premium: ₹#.",
      once: "One-time premium: ₹#.",
      unknown: "Each premium: ₹#.",
    },
    laterPremium: "From the second year: ₹#.",
    everyYear: "Premiums must be paid every year for # years.",
    forYears: "Premiums must be paid for # years.",
    paidOnce: "The premium is paid only once.",
    lifeCover: "Sum assured on death: ₹#.",
    lockIn: "Money cannot be withdrawn during the first # years.",
    sumInsured: "The insurer pays up to ₹# for treatment.",
    daysBeforeCover: "For the first # days, only accidents are covered.",
    oldIllness: "Illnesses you already have are covered only after # months.",
    listedIllness:
      "Some illnesses named in the policy are covered only after # months.",
    shareOfEveryClaim: "You pay #% of every claim yourself.",
    shareOfSomeClaims: "You pay #% of some claims yourself.",
    roomRent: "The insurer pays hospital room rent only up to ₹# a day.",
    roomRentPercent:
      "The insurer pays hospital room rent only up to #% of the sum insured a day.",
    deductible: "The insurer pays only the part of the bill above ₹#.",
  },
  problems: {
    callTooLong: "The recording is over 8 minutes. Upload a shorter part.",
    policyUnreadable:
      "We could not read this file. Use a clear PDF without a password, or photos.",
    policyTooLong:
      "The file is over 8 pages or too large. Upload only the Customer Information Sheet.",
    notAPolicy:
      "We found no life or health policy in this file. We cannot check other insurance yet, such as car or travel. Upload the Customer Information Sheet.",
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
  tryAnother: "Check something else",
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
  askInWriting: "We did not find this in the policy. Ask for it in writing.",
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
  exit: {
    title: "Already have the policy? You may still be able to return it",
    help: "You can return a life or health policy within 30 days of getting it, and get your money back after some deductions. Returning it also ends the cover. You can return a health policy only if you have not made a claim.",
    received: "When did you get the policy document?",
    future: "That date is in the future. Pick the day you got the policy.",
    daysLeft: (days, date) =>
      `${days} ${days === 1 ? "day" : "days"} left. Return it by ${date}.`,
    lastDay: "Today is the last day to return it.",
    over: "The 30 days seem to be over. You can still complain to the insurer. If that does not help, complain on Bima Bharosa or call 155255.",
    careful:
      "To be safe, we count the day you got it as day 1. Some insurers count from the day they sent it, so do not wait. This is not legal advice.",
    edit: "Your letter to the insurer. Fill in the blanks before you send it.",
    readIt: "What the letter says",
    email: "Open in email",
    letter: {
      to: "To",
      subject: "Request to cancel my policy in the free look period",
      plan: "Plan",
      policyNumber: "Policy number",
      receivedOn: "I got the policy document on",
      toldDifferently:
        "I want to cancel this policy in the free look period. What I was told when I bought it is different from what the policy says.",
      disagree:
        "I want to cancel this policy in the free look period. I have read its terms and I do not agree with them.",
      policySays: "The policy says:",
      request:
        "Please cancel it and refund my premium within 7 days of getting this letter, as the IRDAI rules say. Please also confirm in writing that you got this letter.",
      name: "Name",
      phone: "Phone",
    },
  },
};
