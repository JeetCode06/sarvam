import type { PolicyKind } from "@/features/policy/terms";
import type { Turn } from "./turns";

export interface DemoCall {
  address: string;
  /** What Saaras wrote down from this call, for when it cannot answer now. */
  savedTurns: Turn[];
}

const agent = (text: string): Turn => ({ isAgent: true, text });
const customer = (text: string): Turn => ({ isAgent: false, text });

/** The voices are made with Bulbul. Nobody real is speaking. */
export const DEMO_CALLS: Record<PolicyKind, DemoCall> = {
  life: {
    address: "/demo-call.mp3",
    savedTurns: [
      agent(
        "नमस्ते आंटी जी, मैं भरोसा जीवन से बोल रहा हूँ। आपके लिए एक बहुत अच्छा plan लाया हूँ, सुरक्षा plus।",
      ),
      customer("अच्छा बेटा, पर मुझे तो बस FD चाहिए थी। इसमें risk तो नहीं है ना?"),
      agent(
        "अरे नहीं, Aunty, यह बिल्कुल FD जैसा ही है। पैसा पूरा safe है, कोई risk नहीं।",
      ),
      customer("कितने साल पैसा देना होगा? 10 साल तो नहीं देना पड़ेगा?"),
      agent("नहीं नहीं, सिर्फ़ 3 साल। साल का ₹100000 बस।"),
      customer("और return कितना मिलेगा, guaranteed है?"),
      agent("हाँ जी, बिल्कुल guaranteed है। 12% हर साल।"),
      customer("मेरी बेटी कह रही थी कि 20 लाख का cover होना चाहिए।"),
      agent("इसमें 10,00,000 का life cover है, Aunty, उतना काफी है।"),
      customer("अगर बीच में पैसे की ज़रूरत पड़ी तो?"),
      agent("जब चाहे निकाल सकती हैं, कोई रोक नहीं है।"),
      customer("ठीक है, मैं घर पर बात करके बताती हूँ।"),
    ],
  },
  health: {
    address: "/demo-call-health.mp3",
    savedTurns: [
      agent(
        "নমস্কার কাকিমা, আমি ভরসা স্বাস্থ্য থেকে বলছি। আপনার জন্য একটা দারুণ health plan আছে, নিরোগ ছায়া।",
      ),
      customer("আমার কিন্তু অনেক দিনের sugar আছে, সেটার চিকিৎসার খরচ পাবো তো?"),
      agent("হ্যাঁ কাকিমা, 1st দিন থেকেই পাবেন।"),
      customer("হাসপাতালে ভর্তি হলে আমাকে কত দিতে হবে?"),
      agent("1 টাকাও না, পুরো bill company দেবে।"),
      customer("আলাদা ঘর নিতে পারবো?"),
      agent("যে কোনো ঘর নিন, ভাড়ার কোনো limit নেই।"),
      customer("মোট কত টাকার cover? আমার ছেলে বলছিল 10,00,000 দরকার।"),
      agent("এটায় ₹5,00,000-এর cover আর premium বছরে ₹18,500 টাকা।"),
      customer("আচ্ছা, বাড়িতে কথা বলে জানাচ্ছি।"),
    ],
  },
};
