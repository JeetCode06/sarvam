export const LANGUAGE_CODES = [
  "hi-IN",
  "bn-IN",
  "mr-IN",
  "gu-IN",
  "pa-IN",
  "ta-IN",
  "te-IN",
  "kn-IN",
  "ml-IN",
  "od-IN",
  "en-IN",
] as const;

export type LanguageCode = (typeof LANGUAGE_CODES)[number];

/** Browsers and screen readers call Odia "or", but Sarvam calls it "od". */
export const toWebTag = (language: LanguageCode): string =>
  language === "od-IN" ? "or-IN" : language;

/**
 * Everyday speech mixes in English words such as "policy" and "sign". Formal
 * speech avoids them, for people who do not know the English ones.
 */
export const SPEECH_STYLES = ["everyday", "formal"] as const;

export type SpeechStyle = (typeof SPEECH_STYLES)[number];

/** Each language is listed in its own script, for people who read only that. */
export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  "hi-IN": "हिन्दी (Hindi)",
  "bn-IN": "বাংলা (Bengali)",
  "mr-IN": "मराठी (Marathi)",
  "gu-IN": "ગુજરાતી (Gujarati)",
  "pa-IN": "ਪੰਜਾਬੀ (Punjabi)",
  "ta-IN": "தமிழ் (Tamil)",
  "te-IN": "తెలుగు (Telugu)",
  "kn-IN": "ಕನ್ನಡ (Kannada)",
  "ml-IN": "മലയാളം (Malayalam)",
  "od-IN": "ଓଡ଼ିଆ (Odia)",
  "en-IN": "English",
};

const SCRIPTS: [LanguageCode, RegExp][] = [
  ["hi-IN", /\p{Script=Devanagari}/gu],
  ["bn-IN", /\p{Script=Bengali}/gu],
  ["gu-IN", /\p{Script=Gujarati}/gu],
  ["pa-IN", /\p{Script=Gurmukhi}/gu],
  ["ta-IN", /\p{Script=Tamil}/gu],
  ["te-IN", /\p{Script=Telugu}/gu],
  ["kn-IN", /\p{Script=Kannada}/gu],
  ["ml-IN", /\p{Script=Malayalam}/gu],
  ["od-IN", /\p{Script=Oriya}/gu],
];

/**
 * Guesses the language from the script, ignoring the English words that agents
 * mix in. Marathi shares its script with Hindi, so it has to be chosen by hand.
 */
export function guessLanguage(text: string): LanguageCode {
  let best: LanguageCode = "en-IN";
  let mostLetters = 0;
  for (const [language, script] of SCRIPTS) {
    const letters = text.match(script)?.length ?? 0;
    if (letters > mostLetters) {
      best = language;
      mostLetters = letters;
    }
  }
  return best;
}
