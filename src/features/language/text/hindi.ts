import type { ResultText } from "./ResultText";

export const hindi: ResultText = {
  language: "भाषा (Language)",
  noPromises: "पॉलिसी के बारे में हमें कोई वादा सुनाई नहीं दिया।",
  nothingAgainst: "जो हमने सुना, उसमें कुछ भी कागज़ के उलट नहीं है।",
  onlyOneAgainst: "जो एक वादा हमने सुना, वह कागज़ से मेल नहीं खाता।",
  against: (count, total) =>
    count === 1
      ? `${total} में से 1 वादा कागज़ से मेल नहीं खाता।`
      : `${total} में से ${count} वादे कागज़ से मेल नहीं खाते।`,
  readTranscript: "जो भी सुना, सब पढ़िए",
  tryAnother: "कोई और बात जाँचिए",
  comparison: "हर वादे के साथ पॉलिसी की लाइन",
  agentSaid: "एजेंट ने कहा",
  paperSays: "कागज़ में लिखा है",
  verdicts: {
    matches: "कागज़ में भी यही है",
    contradicts: "कागज़ में कुछ और लिखा है",
    not_in_paper: "कागज़ में नहीं है",
    not_sure: "हमें पक्का नहीं पता",
  },
  translating: "अनुवाद हो रहा है…",
  askInWriting: "पॉलिसी में इसका कोई ज़िक्र नहीं है। इसे लिखकर माँगिए।",
  readYourself: "हम इसे ठीक से मिला नहीं पाए। पॉलिसी ख़ुद देख लीजिए।",
  page: (page) => `पन्ना ${page}`,
  unmentionedTitle: "यह आपको किसी ने नहीं बताया",
  unmentionedHelp: "ये बातें पॉलिसी में हैं, लेकिन एजेंट से सुनने को नहीं मिलीं।",
  listen: "सुनिए",
  preparing: "आवाज़ तैयार हो रही है",
  voice: "नतीजा, पढ़कर सुनाया गया",
  readAlong: "लिखा हुआ पढ़िए",
  toFormal: "समझने में मुश्किल? अंग्रेज़ी शब्द कम करके सुनिए",
  toEveryday: "रोज़ की बोलचाल में सुनिए",
  writeTitle: "अब इसे लिखकर माँगिए",
  writeHelp:
    "जो बातें पॉलिसी में नहीं हैं, उन्हें एजेंट से लिखकर पक्का कराने के लिए एक विनम्र मैसेज लीजिए। भेजेंगे आप ख़ुद।",
  write: "मैसेज लिखवाइए",
  writing: "लिखा जा रहा है",
  emptyDraft: "आपका मैसेज यहाँ आएगा।",
  editDraft: "पढ़ लीजिए, और जो चाहें बदल लीजिए",
  openWhatsApp: "WhatsApp में खोलिए",
  copy: "कॉपी कीजिए",
  copied: "कॉपी हो गया",
  copyBlocked: "कॉपी नहीं हो पा रहा। लिखा हुआ ख़ुद चुन लीजिए।",
  messageOpening: "नमस्ते, आपने मुझे पॉलिसी के बारे में ये बातें बताई थीं:",
  messageRequest:
    "कृपया हर बात लिखकर कन्फर्म करें, और बताएं कि यह पॉलिसी के किस पेज पर लिखी है।",
  messageClosing: "साइन उसके बाद ही होगा।",
};
