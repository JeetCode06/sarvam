export interface ExamplePitch {
  language: string;
  lang: string;
  text: string;
}

/** Each example mixes true and false claims about the made-up policy. */
export const EXAMPLE_PITCHES: ExamplePitch[] = [
  {
    language: "Bengali",
    lang: "bn",
    text: "কাকিমা, এই plan-টা একদম ব্যাংকের FD-র মতো। শুধু একবার ₹1,00,000 দেবেন, তারপর আর কোনো premium নেই। Return একদম guaranteed, বছরে 12%। সাথে ₹10,00,000-এর life cover। আর প্রত্যেক বছর একটা free health checkup পাবেন।",
  },
  {
    language: "Hindi",
    lang: "hi",
    text: "आंटी, ये plan बिल्कुल बैंक की FD जैसा है। बस एक बार ₹1,00,000 दीजिए, उसके बाद कोई premium नहीं। Return पूरा guaranteed है, साल का 12%। साथ में ₹10,00,000 का life cover। और हर साल एक free health checkup मिलेगा।",
  },
  {
    language: "English",
    lang: "en",
    text: "Aunty, this plan is just like a bank FD. You pay ₹1,00,000 only once, and after that there is no premium. The return is fully guaranteed, 12% a year. You also get a life cover of ₹10,00,000. And there is a free health checkup every year.",
  },
];
