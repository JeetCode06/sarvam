import type { ResultText } from "./ResultText";

export const marathi: ResultText = {
  language: "भाषा (Language)",
  noPromises: "पॉलिसीबद्दल कोणतंही आश्वासन आम्हाला ऐकू आलं नाही.",
  nothingAgainst: "जे ऐकलं, त्यातलं काहीही कागदाच्या विरुद्ध नाही.",
  onlyOneAgainst: "जे एक आश्वासन ऐकलं, ते कागदाशी जुळत नाही.",
  against: (count, total) =>
    count === 1
      ? `${total} पैकी 1 आश्वासन कागदाशी जुळत नाही.`
      : `${total} पैकी ${count} आश्वासनं कागदाशी जुळत नाहीत.`,
  readTranscript: "जे ऐकलं ते सगळं वाचा",
  tryAnother: "दुसरं बोलणं तपासा",
  comparison: "प्रत्येक आश्वासनाशेजारी पॉलिसीतली ओळ",
  agentSaid: "एजंट म्हणाले",
  paperSays: "कागदावर लिहिलं आहे",
  verdicts: {
    matches: "कागदावरही हेच आहे",
    contradicts: "कागदावर वेगळं लिहिलं आहे",
    not_in_paper: "कागदावर नाही",
    not_sure: "आम्हाला खात्री नाही",
  },
  translating: "भाषांतर होत आहे…",
  askInWriting: "पॉलिसीत याचा उल्लेख नाही. हे लिहून मागा.",
  readYourself: "हे आम्हाला नीट जुळवता आलं नाही. पॉलिसी स्वतः वाचा.",
  page: (page) => `पान ${page}`,
  unmentionedTitle: "हे तुम्हाला कोणी सांगितलं नाही",
  unmentionedHelp: "या गोष्टी पॉलिसीत आहेत, पण एजंटकडून ऐकायला मिळाल्या नाहीत.",
  listen: "ऐका",
  preparing: "आवाज तयार होत आहे",
  voice: "निकाल, वाचून दाखवलेला",
  readAlong: "लिहिलेलं वाचा",
  toFormal: "समजायला अवघड आहे? इंग्रजी शब्द कमी करून ऐका",
  toEveryday: "रोजच्या बोलण्यात ऐका",
  writeTitle: "आता हे लिहून मागा",
  writeHelp:
    "जे पॉलिसीत नाही, ते एजंटकडून लेखी पक्कं करून घेण्यासाठी एक नम्र मेसेज घ्या. पाठवायचा तुम्ही स्वतः.",
  write: "मेसेज लिहून घ्या",
  writing: "लिहिलं जात आहे",
  emptyDraft: "तुमचा मेसेज इथे दिसेल.",
  editDraft: "वाचा, आणि हवं ते बदला",
  openWhatsApp: "WhatsApp मध्ये उघडा",
  copy: "कॉपी करा",
  copied: "कॉपी झालं",
  copyBlocked: "कॉपी होत नाही. मजकूर स्वतः निवडा.",
  messageOpening: "नमस्कार, तुम्ही मला पॉलिसीबद्दल या गोष्टी सांगितल्या होत्या:",
  messageRequest:
    "कृपया प्रत्येक गोष्ट लेखी कन्फर्म करा, आणि ती पॉलिसीच्या कोणत्या पानावर लिहिली आहे ते सांगा.",
  messageClosing: "त्यानंतरच मी सही करेन.",
};
