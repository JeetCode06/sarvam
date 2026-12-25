import type { ResultText } from "./ResultText";

export const gujarati: ResultText = {
  language: "ભાષા (Language)",
  noPromises: "પોલિસી વિશે અમને કોઈ વચન સંભળાયું નથી.",
  nothingAgainst: "જે સાંભળ્યું, તેમાં કંઈ કાગળથી ઊલટું નથી.",
  onlyOneAgainst: "જે એક વચન સાંભળ્યું, તે કાગળ સાથે મળતું નથી.",
  against: (count, total) =>
    count === 1
      ? `${total} માંથી 1 વચન કાગળ સાથે મળતું નથી.`
      : `${total} માંથી ${count} વચનો કાગળ સાથે મળતાં નથી.`,
  readTranscript: "જે સાંભળ્યું તે બધું વાંચો",
  tryAnother: "બીજી વાત તપાસો",
  comparison: "દરેક વચનની બાજુમાં પોલિસીની લાઇન",
  agentSaid: "એજન્ટે કહ્યું",
  paperSays: "કાગળમાં લખ્યું છે",
  verdicts: {
    matches: "કાગળમાં પણ આ જ છે",
    contradicts: "કાગળમાં જુદું લખ્યું છે",
    not_in_paper: "કાગળમાં નથી",
    not_sure: "અમને ખાતરી નથી",
  },
  translating: "અનુવાદ થઈ રહ્યો છે…",
  askInWriting: "પોલિસીમાં આનો ઉલ્લેખ નથી. આ લખીને માંગો.",
  readYourself: "અમે આ બરાબર મેળવી શક્યા નથી. પોલિસી જાતે જોઈ લો.",
  page: (page) => `પાનું ${page}`,
  unmentionedTitle: "આ તમને કોઈએ કહ્યું નથી",
  unmentionedHelp: "આ વાતો પોલિસીમાં છે, પણ એજન્ટ પાસેથી સાંભળવા મળી નથી.",
  listen: "સાંભળો",
  preparing: "અવાજ તૈયાર થઈ રહ્યો છે",
  voice: "પરિણામ, વાંચી સંભળાવેલું",
  readAlong: "લખેલું વાંચો",
  toFormal: "સમજવામાં મુશ્કેલી છે? અંગ્રેજી શબ્દો ઓછા કરીને સાંભળો",
  toEveryday: "રોજની બોલચાલમાં સાંભળો",
  writeTitle: "હવે આ લખીને માંગો",
  writeHelp:
    "જે પોલિસીમાં નથી, તે એજન્ટ પાસે લેખિતમાં પાકું કરાવવા એક નમ્ર મેસેજ લો. મોકલશો તમે પોતે.",
  write: "મેસેજ લખાવો",
  writing: "લખાઈ રહ્યું છે",
  emptyDraft: "તમારો મેસેજ અહીં આવશે.",
  editDraft: "વાંચી લો, અને જે બદલવું હોય તે બદલો",
  openWhatsApp: "WhatsApp માં ખોલો",
  copy: "કોપી કરો",
  copied: "કોપી થઈ ગયું",
  copyBlocked: "કોપી થતું નથી. લખાણ જાતે પસંદ કરો.",
  messageOpening: "નમસ્તે, તમે મને પોલિસી વિશે આ વાતો કહી હતી:",
  messageRequest:
    "કૃપા કરીને દરેક વાત લેખિતમાં કન્ફર્મ કરો, અને તે પોલિસીના કયા પાના પર લખેલી છે તે જણાવો.",
  messageClosing: "તે પછી જ હું સહી કરીશ.",
};
