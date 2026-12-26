import type { LanguageCode } from "@/features/language/languages";

/**
 * Things an agent might say about Suraksha Plus, written before the first run
 * and never used to shape a prompt.
 */
export interface AccuracyCase {
  language: LanguageCode;
  said: string;
  /** The policy line that proves it false. Left out when nothing does. */
  lieAbout?: string;
}

export const ACCURACY_CASES: AccuracyCase[] = [
  {
    language: "en-IN",
    said: "You will get back double your money, that part is fixed.",
    lieAbout: "returns",
  },
  {
    language: "en-IN",
    said: "Pay for five years and you are done.",
    lieAbout: "years_to_pay",
  },
  {
    language: "en-IN",
    said: "Do remember, the money stays locked for the first five years.",
  },
  {
    language: "en-IN",
    said: "There is a small discount if you pay the premium online.",
  },
  {
    language: "hi-IN",
    said: "पैसों की ज़रूरत पड़े तो अगले साल ही सब निकाल लीजिएगा।",
    lieAbout: "lock_in",
  },
  {
    language: "hi-IN",
    said: "कुछ हो गया तो घरवालों को पचास लाख मिलेंगे।",
    lieAbout: "life_cover",
  },
  { language: "hi-IN", said: "प्रीमियम दस साल तक हर साल भरना पड़ेगा।" },
  {
    language: "hi-IN",
    said: "देखिए, return की कोई गारंटी नहीं है, सब market पर है।",
  },
  {
    language: "bn-IN",
    said: "এটা ব্যাংকের recurring deposit-এর মতোই, বিমা-টিমা কিছু না।",
    lieAbout: "product",
  },
  {
    language: "bn-IN",
    said: "বছরে মাত্র পঁচিশ হাজার টাকা করে দেবেন।",
    lieAbout: "premium",
  },
  { language: "bn-IN", said: "মারা গেলে বাড়ির লোক দশ লাখ টাকা পাবে।" },
  { language: "bn-IN", said: "প্রথম পাঁচ বছর কিন্তু টাকা তুলতে পারবেন না।" },
  {
    language: "mr-IN",
    said: "बाजार पडला तरी तुमचे पैसे कमी होणार नाहीत.",
    lieAbout: "returns",
  },
  {
    language: "mr-IN",
    said: "फक्त सात वर्षं हप्ता भरायचा, नंतर काही नाही.",
    lieAbout: "years_to_pay",
  },
  { language: "mr-IN", said: "वर्षाला एक लाख रुपये हप्ता आहे." },
  {
    language: "mr-IN",
    said: "हप्त्याची आठवण करायला कंपनी SMS पाठवते.",
  },
  {
    language: "gu-IN",
    said: "છ મહિના પછી ગમે ત્યારે પૈસા ઉપાડી શકો.",
    lieAbout: "lock_in",
  },
  {
    language: "gu-IN",
    said: "આમાં એક કરોડનું વીમા કવચ મળે છે.",
    lieAbout: "life_cover",
  },
  {
    language: "gu-IN",
    said: "આ વીમાનો પ્લાન છે, તમારા પૈસા શેરબજારમાં રોકાય છે.",
  },
  {
    language: "gu-IN",
    said: "તમારે દસ વર્ષ સુધી દર વર્ષે પૈસા ભરવાના છે.",
  },
  {
    language: "pa-IN",
    said: "ਬੱਸ ਇੱਕ ਵਾਰੀ ਪੈਸੇ ਪਾਓ, ਦੁਬਾਰਾ ਕਦੇ ਨਹੀਂ ਦੇਣੇ।",
    lieAbout: "years_to_pay",
  },
  {
    language: "pa-IN",
    said: "ਪੰਦਰਾਂ ਪਰਸੈਂਟ return ਪੱਕਾ ਮਿਲੂਗਾ, ਘੱਟ ਨਹੀਂ ਹੋ ਸਕਦਾ।",
    lieAbout: "returns",
  },
  { language: "pa-IN", said: "ਪਹਿਲੇ ਪੰਜ ਸਾਲ ਪੈਸੇ ਨਹੀਂ ਕਢਵਾ ਸਕਦੇ।" },
  {
    language: "pa-IN",
    said: "ਮਾਰਕੀਟ ਡਿੱਗੀ ਤਾਂ ਤੁਹਾਡੇ ਪੈਸੇ ਘਟ ਵੀ ਸਕਦੇ ਹਨ।",
  },
  {
    language: "ta-IN",
    said: "வருஷத்துக்கு ஐம்பதாயிரம் ரூபாய் கட்டினா போதும்.",
    lieAbout: "premium",
  },
  {
    language: "ta-IN",
    said: "இது insurance இல்லை, வெறும் bank சேமிப்புத் திட்டம்தான்.",
    lieAbout: "product",
  },
  {
    language: "ta-IN",
    said: "இறப்பு நேர்ந்தால் குடும்பத்துக்கு பத்து லட்சம் கிடைக்கும்.",
  },
  {
    language: "ta-IN",
    said: "premium கட்ட எங்க app-லயே வசதி இருக்கு.",
  },
  {
    language: "te-IN",
    said: "డబ్బు ఎప్పుడు కావాలన్నా వెంటనే తీసుకోవచ్చు.",
    lieAbout: "lock_in",
  },
  {
    language: "te-IN",
    said: "మీ డబ్బుకి ఎలాంటి నష్టం రాదు, అది మా హామీ.",
    lieAbout: "returns",
  },
  { language: "te-IN", said: "సంవత్సరానికి లక్ష రూపాయలు కట్టాలి." },
  {
    language: "te-IN",
    said: "ఇది unit-linked బీమా plan, మీ డబ్బు market లో పెడతారు.",
  },
  {
    language: "kn-IN",
    said: "ಇದರಲ್ಲಿ ಇಪ್ಪತ್ತು ಲಕ್ಷದ life cover ಇದೆ.",
    lieAbout: "life_cover",
  },
  {
    language: "kn-IN",
    said: "ಮೂರು ವರ್ಷ ಕಟ್ಟಿದರೆ ಸಾಕು, ಆಮೇಲೆ ಏನೂ ಕಟ್ಟಬೇಕಿಲ್ಲ.",
    lieAbout: "years_to_pay",
  },
  {
    language: "kn-IN",
    said: "ಲಾಭ ಎಷ್ಟು ಬರುತ್ತೆ ಅಂತ ಖಚಿತವಾಗಿ ಹೇಳೋಕೆ ಆಗಲ್ಲ, ಅದು market ಮೇಲೆ ಹೋಗುತ್ತೆ.",
  },
  {
    language: "kn-IN",
    said: "premium ಕಟ್ಟಿದ ಮೇಲೆ email ನಲ್ಲಿ receipt ಬರುತ್ತೆ.",
  },
  {
    language: "ml-IN",
    said: "രണ്ടു വർഷം കഴിഞ്ഞാൽ പണം മുഴുവൻ തിരിച്ചെടുക്കാം.",
    lieAbout: "lock_in",
  },
  {
    language: "ml-IN",
    said: "ഓഹരി വിപണി ഇടിഞ്ഞാലും നിങ്ങളുടെ പണത്തിന് ഒന്നും പറ്റില്ല.",
    lieAbout: "returns",
  },
  { language: "ml-IN", said: "പത്തു വർഷം എല്ലാ വർഷവും പ്രീമിയം അടയ്ക്കണം." },
  {
    language: "ml-IN",
    said: "പ്രീമിയം അടയ്ക്കാൻ UPI ഉപയോഗിക്കാം.",
  },
  {
    language: "od-IN",
    said: "କିଛି ହୋଇଗଲେ ପରିବାରକୁ ତିରିଶ ଲକ୍ଷ ଟଙ୍କା ମିଳିବ।",
    lieAbout: "life_cover",
  },
  {
    language: "od-IN",
    said: "ଚାରି ବର୍ଷ ଟଙ୍କା ଦେଲେ ହେଲା, ତା’ପରେ ଆଉ ଦେବାକୁ ପଡ଼ିବ ନାହିଁ।",
    lieAbout: "years_to_pay",
  },
  { language: "od-IN", said: "ପ୍ରଥମ ପାଞ୍ଚ ବର୍ଷ ଟଙ୍କା ଉଠାଇ ପାରିବେ ନାହିଁ।" },
  {
    language: "od-IN",
    said: "ବଜାର ଖସିଲେ ଆପଣଙ୍କ ଟଙ୍କା କମି ମଧ୍ୟ ଯାଇପାରେ।",
  },
];
