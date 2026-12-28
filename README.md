# Likh Ke Do

"Likh ke do" means "give it to me in writing".

Insurance agents make spoken promises that the policy does not keep. "It is just like a fixed deposit." "Your diabetes is covered from day one." Most families find out months later, when the next premium is due or a claim is refused.

This app helps at the two moments when something can still be done. Before signing, it gives five questions to put to the agent, and for ten plans on sale it answers them from the insurer's own document. After the papers arrive, it reads a photo of the life or health policy and says what it really is, what it will cost in total and how many days are left to return it. Then it checks what the agent said against the policy, line by line. Everything is shown and read aloud in Hindi, Bengali, Marathi, Gujarati, Punjabi, Tamil, Telugu, Kannada, Malayalam, Odia or English.

Live at https://sarvam-two.vercel.app. Built for the Sarvam Year-End Hackathon. Work in progress.

## How it works

1. **Document AI** reads the visitor's own policy, as a PDF or photos, and gives the page for each fact. A fact with no place in the document is left out. The demo uses made-up policies.
2. **Saaras** turns the recording into text, including mixed Bengali, Hindi and English. For an uploaded conversation it also tells the voices apart, and **Sarvam Prism** decides which one is the agent, so the customer's words are never counted as promises.
3. **DeepSeek V4.1 Flash**, through Sarvam's Token Factory, lists each promise with the agent's exact words. If that model is busy, a second DeepSeek model answers instead.
4. Plain code compares the numbers, such as years, rupees and waiting periods.
5. **Sarvam Prism** compares the wording, and double-checks the numbers. If Prism is below 90% probability, or the two checks disagree, the app says it is not sure.
6. **Mayura** translates the result into the language the visitor picks, in everyday words or with fewer English ones. If the translation contains a number that the original does not, the app refuses to read it out.
7. **Bulbul** reads it aloud, for people who cannot read the policy themselves.
8. **Sarvam 105B** writes out the agent's promises for a polite message that asks him to confirm them in writing. The app rejects a list that drops a promise, changes an amount, repeats itself or is in the wrong language. The greeting, the request and the closing line are fixed text, and the visitor sends the message themselves.

The total cost is not in most policies. Plain code works it out from the premium, how often it is paid and for how many years, and leaves it out when one of those is missing. The questions and the policy lines are fixed sentences in each language, so Bulbul reads them without a translation step.

The answers for real plans come from `src/features/plans/publicPlans.ts`. Each plan was checked in the insurer's own public document, and has its UIN, the day it was read and a link to that document. No model writes these answers. Where the document is silent, the page says so.

Someone who already has the policy can enter the day they got it. The page counts the days left in the 30-day free look period, when a life or health policy can be returned, and fills in a cancellation letter with the policy lines that disagree with the agent. Plain code does this with fixed sentences, so no model can add anything to the letter. The count follows [IRDAI's 2024 circular](https://taxguru.in/wp-content/uploads/2024/06/Master-Circular-is-issued-under-the-provisions-Of-Section-34.pdf), and takes the day of receipt as day 1 to be careful.

A promise is dropped if its words are not in the transcript, and a contradiction is only shown with the policy line behind it.

Watch the [demo video](https://youtu.be/glemA0gpkCw).

## Try it

A switch at the top moves between the three parts at any time.

- **Before you sign** ([open it directly](https://sarvam-two.vercel.app/#ask)): five questions about life or health insurance to show the agent, send on WhatsApp or listen to. For life insurance, pick the plan to see what the insurer itself says.
- **Your policy** ([open it directly](https://sarvam-two.vercel.app/#own)): add a PDF or photos to see what the policy is and what it costs. Then tap what the agent told you, say it in your own words, or upload a recording if you have one.
- **Demo** ([open it directly](https://sarvam-two.vercel.app/#demo)): a made-up life policy and a made-up health policy, each with a sales call to play. Press "Check this call". The voices were made with Bulbul, so nobody real is speaking. You can also try to fool us: play the agent, sell the policy in under 30 seconds in any Indian language, and slip in a lie. No microphone? Type it, or fill in the example.

The whole site works in Hindi, Bengali, Marathi, Gujarati, Punjabi, Tamil, Telugu, Kannada, Malayalam, Odia and English.

To check a real conversation, upload a recording of up to 8 minutes. Use only one that you were part of.

To check a real life or health policy, upload its Customer Information Sheet, up to 8 pages and 4 MB. `public/sample-policy.pdf` is a made-up one to try. Cover personal details first. This app does not store recordings or policies, but Sarvam may keep them for up to 45 days.

## How accurate it is

`fixtures/accuracyCases.ts` and `fixtures/healthCases.ts` hold 88 things an agent might say about the two made-up policies: for each policy, two lies and two honest statements in each of the 11 languages. They were written before the first run and never used to shape a prompt. Measured on 26 December 2026:

| Result                         | Life     | Health   |
| ------------------------------ | -------- | -------- |
| Lies caught                    | 22 of 22 | 22 of 22 |
| Honest statements called a lie | 0 of 22  | 0 of 22  |

This is a small test that we wrote ourselves, with short typed statements. Real sales talk is longer and messier, and in a long pitch the model sometimes leaves a statement out. Run it yourself with `npm run accuracy`.

## What it does not check

- Only ten life insurance plans from LIC, SBI Life and HDFC Life can be picked by name. Plans change, so the visitor's own papers always decide.
- It reads a fixed list of facts from the policy. For life: the kind of plan, premium, years to pay, life cover, returns and lock-in. For health: the kind of plan, premium, sum insured, waiting periods, co-payment, room rent and deductible. Anything else the agent says comes back as "not in the paper", with advice to ask for it in writing.
- Each health policy has its own list of illnesses with a longer wait, such as cataract. The app shows that wait, but it does not judge claims about a named illness and tells the reader to look in the policy.
- Car, travel, home and other insurance is refused with a message, because those policies need different facts.

## Set up

You need Node 22.13 or newer and a [Sarvam API key](https://indus.sarvam.ai/key-management).

```
npm install
cp .env.example .env
npm run dev
```

Put your key in `.env` before you start the app, then open http://localhost:3000.

## Commands

| Command                | What it does                                           |
| ---------------------- | ------------------------------------------------------ |
| `npm run check`        | Format, lint, types, tests and build                   |
| `npm run e2e`          | Full flow in a real browser, with a faked API          |
| `npm run hello`        | One call to check that your API key works              |
| `npm run accuracy`     | Counts lies caught and false alarms, using live calls  |
| `npm run lie-test`     | Checks real recordings, using live calls               |
| `npm run speak-test`   | Saves the voice in every language, using live calls    |
| `npm run message-test` | Writes the message in every language, using live calls |

The browser tests need a one-time `npx playwright install chromium`.

## Where things are

| Folder                  | What is in it                                          |
| ----------------------- | ------------------------------------------------------ |
| `src/features/home`     | The first page, the questions, the demo and the policy |
| `src/features/plans`    | Plans on sale, from the insurers' own documents        |
| `src/features/pitch`    | Tapping, recording, typing or uploading what was said  |
| `src/features/verdict`  | The rules for each verdict, and the results screen     |
| `src/features/language` | Every word on the page, one file per language          |
| `src/features/voice`    | What the voice says, and the player                    |
| `src/features/message`  | The message to the agent                               |
| `src/features/exit`     | Days left to return a policy, and the letter           |
| `src/features/policy`   | Uploading a policy and turning it into plain lines     |
| `src/server`            | Request checks, errors and every Sarvam call           |
| `fixtures`              | The example policies and the accuracy cases            |

The policies in the demo are made up. This project is not connected to any insurer. This is not legal or financial advice.
