import type { LanguageCode } from "./languages";

interface VoiceLabels {
  listen: string;
  preparing: string;
  readAlong: string;
  toFormal: string;
  toEveryday: string;
}

/** The voice is for people who may not read English, so its controls are too. */
export const VOICE_LABELS: Record<LanguageCode, VoiceLabels> = {
  "hi-IN": {
    listen: "सुनिए (Listen)",
    preparing: "आवाज़ तैयार हो रही है",
    readAlong: "लिखा हुआ पढ़िए",
    toFormal: "समझने में मुश्किल? कम अंग्रेज़ी शब्दों में सुनिए",
    toEveryday: "रोज़ की बोलचाल में सुनिए",
  },
  "bn-IN": {
    listen: "শুনুন (Listen)",
    preparing: "আওয়াজ তৈরি হচ্ছে",
    readAlong: "লেখাটা পড়ুন",
    toFormal: "বুঝতে অসুবিধা হচ্ছে? কম ইংরেজি শব্দে শুনুন",
    toEveryday: "রোজকার কথায় শুনুন",
  },
  "mr-IN": {
    listen: "ऐका (Listen)",
    preparing: "आवाज तयार होत आहे",
    readAlong: "लिहिलेलं वाचा",
    toFormal: "समजायला अवघड आहे? कमी इंग्रजी शब्दांत ऐका",
    toEveryday: "रोजच्या बोलण्यात ऐका",
  },
  "gu-IN": {
    listen: "સાંભળો (Listen)",
    preparing: "અવાજ તૈયાર થઈ રહ્યો છે",
    readAlong: "લખેલું વાંચો",
    toFormal: "સમજવામાં મુશ્કેલી છે? ઓછા અંગ્રેજી શબ્દોમાં સાંભળો",
    toEveryday: "રોજની બોલચાલમાં સાંભળો",
  },
  "pa-IN": {
    listen: "ਸੁਣੋ (Listen)",
    preparing: "ਆਵਾਜ਼ ਤਿਆਰ ਹੋ ਰਹੀ ਹੈ",
    readAlong: "ਲਿਖਿਆ ਹੋਇਆ ਪੜ੍ਹੋ",
    toFormal: "ਸਮਝਣ ਵਿੱਚ ਮੁਸ਼ਕਲ ਹੈ? ਘੱਟ ਅੰਗਰੇਜ਼ੀ ਸ਼ਬਦਾਂ ਵਿੱਚ ਸੁਣੋ",
    toEveryday: "ਰੋਜ਼ ਦੀ ਬੋਲੀ ਵਿੱਚ ਸੁਣੋ",
  },
  "ta-IN": {
    listen: "கேளுங்கள் (Listen)",
    preparing: "குரல் தயாராகிறது",
    readAlong: "எழுத்தில் படியுங்கள்",
    toFormal: "புரியவில்லையா? குறைந்த ஆங்கிலச் சொற்களுடன் கேளுங்கள்",
    toEveryday: "அன்றாடப் பேச்சில் கேளுங்கள்",
  },
  "te-IN": {
    listen: "వినండి (Listen)",
    preparing: "ఆడియో సిద్ధమవుతోంది",
    readAlong: "రాసినది చదవండి",
    toFormal: "అర్థం కాలేదా? తక్కువ ఇంగ్లీష్ పదాలతో వినండి",
    toEveryday: "రోజువారీ మాటల్లో వినండి",
  },
  "kn-IN": {
    listen: "ಕೇಳಿ (Listen)",
    preparing: "ಧ್ವನಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ",
    readAlong: "ಬರೆದಿರುವುದನ್ನು ಓದಿ",
    toFormal: "ಅರ್ಥವಾಗಲಿಲ್ಲವೇ? ಕಡಿಮೆ ಇಂಗ್ಲಿಷ್ ಪದಗಳಲ್ಲಿ ಕೇಳಿ",
    toEveryday: "ದಿನನಿತ್ಯದ ಮಾತಿನಲ್ಲಿ ಕೇಳಿ",
  },
  "en-IN": {
    listen: "Listen",
    preparing: "Preparing the voice",
    readAlong: "Read what it says",
    toFormal: "Hear it in formal words",
    toEveryday: "Hear it in everyday words",
  },
};
