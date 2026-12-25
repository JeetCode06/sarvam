import { LANGUAGE_CODES } from "@/features/language/languages";
import { createSarvamClient } from "@/server/sarvam/client";
import { writeMessage } from "@/server/sarvam/writeMessage";

const promises = [
  {
    quote: "सुरक्षा plus में हर साल सिर्फ ₹50,000 देने हैं",
    meaningInEnglish: "The customer must pay ₹50,000 each year.",
  },
  {
    quote: "3 साल बाद आप पैसा कभी भी निकाल सकते हैं",
    meaningInEnglish: "The money can be withdrawn any time after 3 years.",
  },
  {
    quote: "और maturity का पूरा पैसा tax free है",
    meaningInEnglish: "The full maturity amount is tax free.",
  },
];

const client = createSarvamClient();

for (const language of LANGUAGE_CODES) {
  try {
    const message = await writeMessage(client, { language, promises });
    console.log(`\nPASS ${language}\n${message}`);
  } catch (error) {
    process.exitCode = 1;
    console.log(`\nFAIL ${language}\n`, error);
  }
}
