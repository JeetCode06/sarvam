import { SarvamAIClient } from "sarvamai";

const client = new SarvamAIClient({
  apiSubscriptionKey: process.env.SARVAM_API_KEY,
});

const response = await client.chat.completionsV2({
  model: "sarvam-105b",
  messages: [
    {
      role: "user",
      content: "Say hello in Hindi, Bengali and Malayalam, one line each.",
    },
  ],
  max_tokens: 1024,
});

console.log(response.choices[0].message.content);
