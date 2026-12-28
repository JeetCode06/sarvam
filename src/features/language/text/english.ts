import type { PageText } from "./PageText";

export const english: PageText = {
  language: "Language",
  start: {
    purpose:
      "“Give it to me in writing.” Find out what an insurance policy really is, before it is too late.",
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
  modes: { ask: "Before you sign", own: "Your policy", demo: "Demo" },
  choices: {
    ask: {
      title: "An agent is selling you a policy",
      help: "Pick the plan and see what the insurer's own document says. Then ask the agent five questions.",
      open: "See the questions",
    },
    own: {
      title: "You already have the policy",
      help: "Take a photo of it. See what it really is, what you will pay in total, and how many days are left to return it.",
      open: "Check the policy",
    },
    demo: {
      title: "See the demo",
      help: "A made-up policy and a sales call are ready. Listen, read, and see what we catch.",
      open: "Open the demo",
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
  own: { title: "What is this policy, really?" },
  example: {
    said: "“Pay ₹1,00,000 only once.”",
    paper: "₹1,00,000 every year for 10 years. That is ₹10,00,000.",
  },
  ask: {
    title: "Ask this before you sign",
    help: "Show this page to the agent, or send it. Ask for the answers in writing.",
    questions: {
      life: [
        "Is this a bank deposit, or is it insurance?",
        "For how many years do I have to pay?",
        "How much will I pay in total?",
        "When can I take my money out?",
        "What do I lose if I stop after one year?",
      ],
      health: [
        "From which day are the illnesses I already have covered?",
        "How much of each bill will I pay myself?",
        "What is the limit on hospital room rent?",
        "Which illnesses are covered only later, and when?",
        "Can the premium go up next year?",
      ],
    },
    paper: {
      life: "Also ask for the Benefit Illustration, signed by the agent.",
      health: "Also ask for the Customer Information Sheet.",
    },
    opening: "Before I sign, please answer these questions in writing:",
    next: "Have the brochure or the papers?",
  },
  plans: {
    which: "Which plan is it?",
    choose: "Choose a plan",
    years: "You choose how many years to pay: #.",
    orOnce:
      "You can also choose to pay only once. The next answers are for people who pay every year.",
    total: "₹1,00,000 a year for @ years is ₹# in all.",
    afterYear:
      "If you need it early, you have to give up the policy, and only after paying for at least 1 full year.",
    whilePaid:
      "The amounts written in the policy are guaranteed only if you pay every premium.",
    nothingYet: "If you stop after 1 year, no money back is guaranteed.",
    afterTwo:
      "If you pay for 2 years and stop in the second one, only #% of your premiums is guaranteed.",
    charge:
      "The insurer keeps a charge, and pays you the rest only when the policy is # years old.",
    source: "Read the insurer's own document",
    careful:
      "We read it on #. Plans change, so your own papers decide. This site is not connected to any insurer.",
  },
  glance: {
    life: "This is insurance, not a bank deposit.",
    health: "This is health insurance, not savings.",
  },
  told: {
    title: "What did the agent tell you?",
    help: "Tap what you heard.",
    lines: {
      life: [
        "It is just like an FD.",
        "You pay only once.",
        "The return is guaranteed.",
        "You can take the money out any time.",
      ],
      health: [
        "Illnesses you already have are covered from the first day.",
        "The company pays the whole bill.",
        "Take any hospital room, there is no limit on the rent.",
        "There is no waiting period.",
      ],
    },
    ownWords: "Or say it in your own words",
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
    total: "In total, you will pay ₹# over @ years.",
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
  savedCall:
    "Sarvam is slow right now, so these are the words it wrote down from this call earlier. The check is new.",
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
