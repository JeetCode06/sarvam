# Likh Ke Do

"Likh ke do" means "give it to me in writing".

Insurance agents make spoken promises that the policy does not keep. This app takes a recording of the sales pitch, finds each promise, and shows it next to the matching line in the policy.

Built for the Sarvam Year-End Hackathon. Work in progress.

## How it works

1. **Saaras** turns the recording into text, including mixed Bengali, Hindi and English.
2. **DeepSeek V4.1 Flash**, through Sarvam's Token Factory, lists each promise with the agent's exact words.
3. Plain code compares the numbers, such as years and rupees.
4. **Sarvam Prism** compares the wording, and double-checks the numbers. If Prism is below 90% probability, or the two checks disagree, the app says it is not sure.

A promise is dropped if its words are not in the transcript, and a contradiction is only shown with the policy line behind it.

## Set up

You need Node 22.13 or newer and a [Sarvam API key](https://indus.sarvam.ai/key-management).

```
npm install
cp .env.example .env
npm run dev
```

Put your key in `.env` before you start the app.

## Commands

| Command            | What it does                              |
| ------------------ | ----------------------------------------- |
| `npm run check`    | Format, lint, types, tests and build      |
| `npm run hello`    | One call to check that your API key works |
| `npm run lie-test` | Checks real recordings, using live calls  |

The policy in this project is made up. This is not legal or financial advice.
