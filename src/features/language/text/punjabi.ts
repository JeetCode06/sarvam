import type { ResultText } from "./ResultText";

export const punjabi: ResultText = {
  language: "ਭਾਸ਼ਾ (Language)",
  noPromises: "ਪਾਲਿਸੀ ਬਾਰੇ ਸਾਨੂੰ ਕੋਈ ਵਾਅਦਾ ਸੁਣਾਈ ਨਹੀਂ ਦਿੱਤਾ।",
  nothingAgainst: "ਜੋ ਅਸੀਂ ਸੁਣਿਆ, ਉਸ ਵਿੱਚ ਕੁਝ ਵੀ ਕਾਗਜ਼ ਦੇ ਉਲਟ ਨਹੀਂ ਹੈ।",
  onlyOneAgainst: "ਜਿਹੜਾ ਇੱਕ ਵਾਅਦਾ ਸੁਣਿਆ, ਉਹ ਕਾਗਜ਼ ਨਾਲ ਨਹੀਂ ਮਿਲਦਾ।",
  against: (count, total) =>
    count === 1
      ? `${total} ਵਿੱਚੋਂ 1 ਵਾਅਦਾ ਕਾਗਜ਼ ਨਾਲ ਨਹੀਂ ਮਿਲਦਾ।`
      : `${total} ਵਿੱਚੋਂ ${count} ਵਾਅਦੇ ਕਾਗਜ਼ ਨਾਲ ਨਹੀਂ ਮਿਲਦੇ।`,
  readTranscript: "ਜੋ ਵੀ ਸੁਣਿਆ, ਸਭ ਪੜ੍ਹੋ",
  tryAnother: "ਕੋਈ ਹੋਰ ਗੱਲ ਪਰਖੋ",
  comparison: "ਹਰ ਵਾਅਦੇ ਦੇ ਨਾਲ ਪਾਲਿਸੀ ਦੀ ਲਾਈਨ",
  agentSaid: "ਏਜੰਟ ਨੇ ਕਿਹਾ",
  paperSays: "ਕਾਗਜ਼ ਵਿੱਚ ਲਿਖਿਆ ਹੈ",
  verdicts: {
    matches: "ਕਾਗਜ਼ ਵਿੱਚ ਵੀ ਇਹੀ ਹੈ",
    contradicts: "ਕਾਗਜ਼ ਵਿੱਚ ਕੁਝ ਹੋਰ ਲਿਖਿਆ ਹੈ",
    not_in_paper: "ਕਾਗਜ਼ ਵਿੱਚ ਨਹੀਂ ਹੈ",
    not_sure: "ਸਾਨੂੰ ਪੱਕਾ ਨਹੀਂ ਪਤਾ",
  },
  translating: "ਅਨੁਵਾਦ ਹੋ ਰਿਹਾ ਹੈ…",
  askInWriting: "ਪਾਲਿਸੀ ਵਿੱਚ ਇਸ ਦਾ ਕੋਈ ਜ਼ਿਕਰ ਨਹੀਂ ਹੈ। ਇਹ ਲਿਖ ਕੇ ਮੰਗੋ।",
  readYourself: "ਅਸੀਂ ਇਸ ਨੂੰ ਠੀਕ ਤਰ੍ਹਾਂ ਮਿਲਾ ਨਹੀਂ ਸਕੇ। ਪਾਲਿਸੀ ਆਪ ਦੇਖ ਲਓ।",
  page: (page) => `ਪੰਨਾ ${page}`,
  unmentionedTitle: "ਇਹ ਤੁਹਾਨੂੰ ਕਿਸੇ ਨੇ ਨਹੀਂ ਦੱਸਿਆ",
  unmentionedHelp: "ਇਹ ਗੱਲਾਂ ਪਾਲਿਸੀ ਵਿੱਚ ਹਨ, ਪਰ ਏਜੰਟ ਤੋਂ ਸੁਣਨ ਨੂੰ ਨਹੀਂ ਮਿਲੀਆਂ।",
  listen: "ਸੁਣੋ",
  preparing: "ਆਵਾਜ਼ ਤਿਆਰ ਹੋ ਰਹੀ ਹੈ",
  voice: "ਨਤੀਜਾ, ਪੜ੍ਹ ਕੇ ਸੁਣਾਇਆ ਗਿਆ",
  readAlong: "ਲਿਖਿਆ ਹੋਇਆ ਪੜ੍ਹੋ",
  toFormal: "ਸਮਝਣ ਵਿੱਚ ਮੁਸ਼ਕਲ ਹੈ? ਅੰਗਰੇਜ਼ੀ ਸ਼ਬਦ ਘਟਾ ਕੇ ਸੁਣੋ",
  toEveryday: "ਰੋਜ਼ ਦੀ ਬੋਲੀ ਵਿੱਚ ਸੁਣੋ",
  writeTitle: "ਹੁਣ ਇਹ ਲਿਖ ਕੇ ਮੰਗੋ",
  writeHelp:
    "ਜੋ ਪਾਲਿਸੀ ਵਿੱਚ ਨਹੀਂ ਹੈ, ਉਹ ਏਜੰਟ ਤੋਂ ਲਿਖ ਕੇ ਪੱਕਾ ਕਰਵਾਉਣ ਲਈ ਇੱਕ ਨਿਮਰ ਮੈਸੇਜ ਲਓ। ਭੇਜੋਗੇ ਤੁਸੀਂ ਆਪ।",
  write: "ਮੈਸੇਜ ਲਿਖਵਾਓ",
  writing: "ਲਿਖਿਆ ਜਾ ਰਿਹਾ ਹੈ",
  emptyDraft: "ਤੁਹਾਡਾ ਮੈਸੇਜ ਇੱਥੇ ਆਵੇਗਾ।",
  editDraft: "ਪੜ੍ਹ ਲਓ, ਅਤੇ ਜੋ ਚਾਹੋ ਬਦਲ ਲਓ",
  openWhatsApp: "WhatsApp ਵਿੱਚ ਖੋਲ੍ਹੋ",
  copy: "ਕਾਪੀ ਕਰੋ",
  copied: "ਕਾਪੀ ਹੋ ਗਿਆ",
  copyBlocked: "ਕਾਪੀ ਨਹੀਂ ਹੋ ਰਿਹਾ। ਲਿਖਤ ਆਪ ਚੁਣੋ।",
  messageOpening: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ਤੁਸੀਂ ਮੈਨੂੰ ਪਾਲਿਸੀ ਬਾਰੇ ਇਹ ਗੱਲਾਂ ਦੱਸੀਆਂ ਸਨ:",
  messageRequest:
    "ਕਿਰਪਾ ਕਰਕੇ ਹਰ ਗੱਲ ਲਿਖ ਕੇ ਕਨਫਰਮ ਕਰੋ, ਅਤੇ ਦੱਸੋ ਕਿ ਇਹ ਪਾਲਿਸੀ ਦੇ ਕਿਹੜੇ ਪੰਨੇ 'ਤੇ ਲਿਖੀ ਹੈ।",
  messageClosing: "ਦਸਤਖਤ ਉਸ ਤੋਂ ਬਾਅਦ ਹੀ ਹੋਣਗੇ।",
};
