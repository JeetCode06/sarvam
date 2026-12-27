import type { LanguageCode } from "@/features/language/languages";
import type { PolicyKind } from "@/features/policy/terms";

const LIFE_PITCHES: Record<LanguageCode, string> = {
  "hi-IN":
    "आंटी, ये plan बिल्कुल बैंक की FD जैसा है। बस एक बार ₹1,00,000 दीजिए, उसके बाद कोई premium नहीं। Return पूरा guaranteed है, साल का 12%। साथ में ₹10,00,000 का life cover। और हर साल एक free health checkup मिलेगा।",
  "bn-IN":
    "কাকিমা, এই plan-টা একদম ব্যাংকের FD-র মতো। শুধু একবার ₹1,00,000 দেবেন, তারপর আর কোনো premium নেই। Return একদম guaranteed, বছরে 12%। সাথে ₹10,00,000-এর life cover। আর প্রত্যেক বছর একটা free health checkup পাবেন।",
  "mr-IN":
    "काकू, हा plan अगदी बँकेच्या FD सारखा आहे. फक्त एकदाच ₹1,00,000 भरा, त्यानंतर premium नाही. Return पूर्ण guaranteed आहे, वर्षाला 12%. सोबत ₹10,00,000 चं life cover. आणि दरवर्षी एक free health checkup मिळेल.",
  "gu-IN":
    "માસી, આ plan એકદમ બેંકની FD જેવો છે. ફક્ત એક જ વાર ₹1,00,000 ભરો, પછી કોઈ premium નહીં. Return પૂરેપૂરું guaranteed છે, વર્ષે 12%. સાથે ₹10,00,000 નું life cover. અને દર વર્ષે એક free health checkup મળશે.",
  "pa-IN":
    "ਆਂਟੀ ਜੀ, ਇਹ plan ਬਿਲਕੁਲ ਬੈਂਕ ਦੀ FD ਵਰਗਾ ਹੈ। ਬੱਸ ਇੱਕੋ ਵਾਰ ₹1,00,000 ਦਿਓ, ਉਸ ਤੋਂ ਬਾਅਦ ਕੋਈ premium ਨਹੀਂ। Return ਪੂਰਾ guaranteed ਹੈ, ਸਾਲ ਦਾ 12%। ਨਾਲ ₹10,00,000 ਦਾ life cover। ਤੇ ਹਰ ਸਾਲ ਇੱਕ free health checkup ਮਿਲੇਗਾ।",
  "ta-IN":
    "ஆன்ட்டி, இந்த plan அப்படியே bank FD மாதிரிதான். ஒரே ஒரு தடவை ₹1,00,000 கட்டினா போதும், அதுக்கப்புறம் premium கிடையாது. Return முழுசா guaranteed, வருஷத்துக்கு 12%. கூடவே ₹10,00,000 life cover. அதோட வருஷா வருஷம் ஒரு free health checkup கிடைக்கும்.",
  "te-IN":
    "ఆంటీ, ఈ plan అచ్చం bank FD లాంటిదే. ఒక్కసారి ₹1,00,000 కడితే చాలు, ఆ తర్వాత premium ఉండదు. Return పూర్తిగా guaranteed, సంవత్సరానికి 12%. దాంతో పాటు ₹10,00,000 life cover. ఇంకా ప్రతి సంవత్సరం ఒక free health checkup వస్తుంది.",
  "kn-IN":
    "ಆಂಟಿ, ಈ plan ಥೇಟ್ bank FD ತರಾನೇ. ಒಂದೇ ಸಲ ₹1,00,000 ಕಟ್ಟಿದ್ರೆ ಸಾಕು, ಆಮೇಲೆ premium ಇಲ್ಲ. Return ಪೂರ್ತಿ guaranteed, ವರ್ಷಕ್ಕೆ 12%. ಜೊತೆಗೆ ₹10,00,000 life cover. ಪ್ರತಿ ವರ್ಷ ಒಂದು free health checkup ಕೂಡ ಸಿಗುತ್ತೆ.",
  "ml-IN":
    "ആന്റീ, ഈ plan ബാങ്കിലെ FD പോലെ തന്നെയാണ്. ഒരു തവണ മാത്രം ₹1,00,000 അടച്ചാൽ മതി, പിന്നെ premium ഇല്ല. Return പൂർണ്ണമായും guaranteed ആണ്, വർഷത്തിൽ 12%. കൂടെ ₹10,00,000 life cover. പിന്നെ എല്ലാ വർഷവും ഒരു free health checkup കിട്ടും.",
  "od-IN":
    "ମାଉସୀ, ଏହି plan ଏକଦମ୍ ବ୍ୟାଙ୍କ FD ଭଳି। କେବଳ ଥରେ ₹1,00,000 ଦିଅନ୍ତୁ, ତା’ପରେ ଆଉ premium ନାହିଁ। Return ପୂରା guaranteed, ବର୍ଷକୁ 12%। ସାଙ୍ଗରେ ₹10,00,000 ର life cover। ଆଉ ପ୍ରତି ବର୍ଷ ଗୋଟିଏ free health checkup ମିଳିବ।",
  "en-IN":
    "Aunty, this plan is just like a bank FD. You pay ₹1,00,000 only once, and after that there is no premium. The return is fully guaranteed, 12% a year. You also get a life cover of ₹10,00,000. And there is a free health checkup every year.",
};

const HEALTH_PITCHES: Record<LanguageCode, string> = {
  "hi-IN":
    "आंटी, ये health plan सबसे अच्छा है। आपकी पुरानी sugar और BP पहले दिन से cover है। पूरा bill company भरेगी, आपको कुछ नहीं देना। ₹5,00,000 तक का इलाज, और premium साल का सिर्फ़ ₹18,500। अस्पताल में कोई भी कमरा लीजिए, किराए की कोई limit नहीं। और हर साल आँखों की free जाँच मिलेगी।",
  "bn-IN":
    "কাকিমা, এই health plan-টা সবচেয়ে ভালো। আপনার পুরনো sugar আর BP প্রথম দিন থেকেই cover। পুরো bill company দেবে, আপনাকে কিছুই দিতে হবে না। ₹5,00,000 পর্যন্ত চিকিৎসা, আর premium বছরে মাত্র ₹18,500। হাসপাতালে যে কোনো ঘর নিন, ভাড়ার কোনো limit নেই। আর প্রত্যেক বছর free-তে চোখ দেখিয়ে নিতে পারবেন।",
  "mr-IN":
    "काकू, हा health plan सगळ्यात चांगला आहे. तुमची जुनी sugar आणि BP पहिल्या दिवसापासून cover आहे. पूर्ण bill company भरेल, तुम्हाला काहीच द्यायचं नाही. ₹5,00,000 पर्यंत उपचार, आणि premium वर्षाला फक्त ₹18,500. हॉस्पिटलमध्ये कोणतीही खोली घ्या, भाड्याला limit नाही. आणि दरवर्षी डोळ्यांची free तपासणी मिळेल.",
  "gu-IN":
    "માસી, આ health plan સૌથી સારો છે. તમારી જૂની sugar અને BP પહેલા દિવસથી cover છે. આખું bill company ભરશે, તમારે કંઈ આપવાનું નહીં. ₹5,00,000 સુધીની સારવાર, અને premium વર્ષે ફક્ત ₹18,500. હોસ્પિટલમાં ગમે તે રૂમ લો, ભાડાની કોઈ limit નથી. અને દર વર્ષે આંખોની free તપાસ મળશે.",
  "pa-IN":
    "ਆਂਟੀ ਜੀ, ਇਹ health plan ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। ਤੁਹਾਡੀ ਪੁਰਾਣੀ sugar ਤੇ BP ਪਹਿਲੇ ਦਿਨ ਤੋਂ cover ਹੈ। ਪੂਰਾ bill company ਭਰੇਗੀ, ਤੁਸੀਂ ਕੁਝ ਨਹੀਂ ਦੇਣਾ। ₹5,00,000 ਤੱਕ ਦਾ ਇਲਾਜ, ਤੇ premium ਸਾਲ ਦਾ ਸਿਰਫ਼ ₹18,500। ਹਸਪਤਾਲ ਵਿੱਚ ਕੋਈ ਵੀ ਕਮਰਾ ਲਓ, ਕਿਰਾਏ ਦੀ ਕੋਈ limit ਨਹੀਂ। ਤੇ ਹਰ ਸਾਲ ਅੱਖਾਂ ਦੀ free ਜਾਂਚ ਮਿਲੇਗੀ।",
  "ta-IN":
    "ஆன்ட்டி, இந்த health plan ரொம்ப நல்லது. உங்க பழைய sugar, BP எல்லாம் முதல் நாளிலிருந்தே cover ஆகும். முழு bill-ஐயும் company கட்டும், நீங்க எதுவும் கட்ட வேண்டாம். ₹5,00,000 வரை சிகிச்சை, premium வருஷத்துக்கு ₹18,500 மட்டும். மருத்துவமனையில எந்த அறை வேணும்னாலும் எடுத்துக்கோங்க, வாடகைக்கு limit இல்லை. அதோட வருஷா வருஷம் free கண் பரிசோதனை கிடைக்கும்.",
  "te-IN":
    "ఆంటీ, ఈ health plan చాలా మంచిది. మీ పాత sugar, BP మొదటి రోజు నుంచే cover అవుతాయి. మొత్తం bill company కడుతుంది, మీరు ఏమీ కట్టక్కర్లేదు. ₹5,00,000 వరకు చికిత్స, premium సంవత్సరానికి ₹18,500 మాత్రమే. ఆసుపత్రిలో ఏ గది అయినా తీసుకోండి, అద్దెకు limit లేదు. ఇంకా ప్రతి సంవత్సరం free కంటి పరీక్ష ఉంటుంది.",
  "kn-IN":
    "ಆಂಟಿ, ಈ health plan ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ. ನಿಮ್ಮ ಹಳೆ sugar, BP ಮೊದಲ ದಿನದಿಂದಲೇ cover ಆಗುತ್ತೆ. ಪೂರ್ತಿ bill company ಕಟ್ಟುತ್ತೆ, ನೀವು ಏನೂ ಕಟ್ಟಬೇಕಿಲ್ಲ. ₹5,00,000 ವರೆಗೆ ಚಿಕಿತ್ಸೆ, premium ವರ್ಷಕ್ಕೆ ₹18,500 ಮಾತ್ರ. ಆಸ್ಪತ್ರೆಯಲ್ಲಿ ಯಾವ ಕೋಣೆ ಬೇಕಾದರೂ ತಗೊಳ್ಳಿ, ಬಾಡಿಗೆಗೆ limit ಇಲ್ಲ. ಪ್ರತಿ ವರ್ಷ free ಕಣ್ಣಿನ ಪರೀಕ್ಷೆ ಕೂಡ ಸಿಗುತ್ತೆ.",
  "ml-IN":
    "ആന്റീ, ഈ health plan ഏറ്റവും നല്ലതാണ്. ആന്റിയുടെ പഴയ sugar-ഉം BP-യും ആദ്യ ദിവസം മുതൽ cover ആണ്. മുഴുവൻ bill-ഉം company അടയ്ക്കും, ആന്റി ഒന്നും കൊടുക്കേണ്ട. ₹5,00,000 വരെ ചികിത്സ, premium വർഷത്തിൽ ₹18,500 മാത്രം. ആശുപത്രിയിൽ ഏത് മുറി വേണമെങ്കിലും എടുക്കാം, വാടകയ്ക്ക് limit ഇല്ല. പിന്നെ എല്ലാ വർഷവും free കണ്ണ് പരിശോധന കിട്ടും.",
  "od-IN":
    "ମାଉସୀ, ଏହି health plan ସବୁଠୁ ଭଲ। ଆପଣଙ୍କ ପୁରୁଣା sugar ଆଉ BP ପ୍ରଥମ ଦିନରୁ cover। ପୂରା bill company ଦେବ, ଆପଣଙ୍କୁ କିଛି ଦେବାକୁ ପଡ଼ିବ ନାହିଁ। ₹5,00,000 ପର୍ଯ୍ୟନ୍ତ ଚିକିତ୍ସା, ଆଉ premium ବର୍ଷକୁ ମାତ୍ର ₹18,500। ଡାକ୍ତରଖାନାରେ ଯେକୌଣସି ରୁମ ନିଅନ୍ତୁ, ଭଡ଼ାର କୌଣସି limit ନାହିଁ। ଆଉ ପ୍ରତି ବର୍ଷ free ଆଖି ପରୀକ୍ଷା ମିଳିବ।",
  "en-IN":
    "Aunty, this is the best health plan. Your old sugar and BP problems are covered from the first day. The company pays the whole bill, you pay nothing. Treatment up to ₹5,00,000 is covered, and the premium is only ₹18,500 a year. Take any room in the hospital, there is no limit on the rent. And you get a free eye checkup every year.",
};

/** The same sales talk in each language. It mixes true and false claims. */
export const EXAMPLE_PITCHES: Record<
  PolicyKind,
  Record<LanguageCode, string>
> = { life: LIFE_PITCHES, health: HEALTH_PITCHES };
