# Likh Ke Do

**"Give it to me in writing." Find out what an insurance policy really is, before it is too late.**

Insurance agents make spoken promises that the policy does not keep. "It is just like a fixed deposit." "Your diabetes is covered from day one." Most families find out months later, when the next premium is due or a claim is refused.

**[Open the site](https://sarvam-two.vercel.app)** | **[Watch the demo video](https://youtu.be/glemA0gpkCw)** | Sarvam Year-End Hackathon, Save More Money track

![Five promises from a Hindi sales call, each beside what the policy says and the page it is on](docs/promises-and-policy.png)

## What it does

**Before you sign.** Pick one of ten life plans on sale from LIC, SBI Life and HDFC Life. Five questions are answered from the insurer's own document: is it a deposit, how many years do I pay, how much in total, when can I take it out, and what do I lose if I stop. The questions work for any other plan too, and there are five more for health insurance.

![The five questions, answered for LIC Jeevan Labh](docs/before-you-sign.png)

**After the papers arrive.** Take a photo of the life or health policy. The app says what it really is, what it will cost in total and how many days are left to return it, and fills in the letter to the insurer.

**When you remember what the agent said.** Tap it, say it, type it or upload the call. Each promise is checked against the policy, and every line opens the page it came from.

Everything is shown and read aloud in Hindi, Bengali, Marathi, Gujarati, Punjabi, Tamil, Telugu, Kannada, Malayalam, Odia or English.

![On a phone: what the policy is, the days left to return it, and a plan explained in Bengali](docs/on-a-phone.png)

## Try it in two minutes

No login and no microphone needed.

1. Open the [demo](https://sarvam-two.vercel.app/#demo), play the sales call, then press **Check this call**. The paper disagrees with 5 of the 8 promises. Press **Page 2** beside a line to see the policy's own words.
2. Change the language at the top, then press **Listen**.
3. Open [Before you sign](https://sarvam-two.vercel.app/#ask) and pick **LIC Jeevan Labh**. The link under the answers opens LIC's own brochure.
4. Open [Your policy](https://sarvam-two.vercel.app/#own), download the sample and upload it. Then tap what the agent told you.
5. Try to fool it. In the demo, play the agent for 30 seconds in any Indian language and slip in a lie.

The policies and sales calls in the demo are made up, and the voices were made with Bulbul, so nobody real is speaking. If Sarvam takes over 25 seconds to write down a demo call, the site uses the words it wrote down from that call earlier, says so, and still checks them live. To check a real conversation, upload a recording of up to 8 minutes, and only one that you were part of. A real policy can have up to 8 pages and 4 MB, and its Customer Information Sheet is enough. Cover personal details first. This app does not store recordings or policies, but Sarvam may keep them for up to 45 days.

## The judges' five questions

| Question            | Where to look                                                                                                                                                                                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Does it work?       | The two-minute tour above, on the live site. It caught [43 of 44 spoken lies](#how-accurate-it-is), even with other people talking, and accused no honest agent. `npm run check` runs 654 tests, and `npm run e2e` goes through the whole site on a phone and a laptop size, in every language |
| Sarvam depth        | [Seven products](#how-it-works). They hear the agent, read the policy, compare the two and say the result aloud                                                                                                                                                                                |
| Is it useful?       | It helps while something can still be done: before signing, or within the 30 days when a policy can be returned                                                                                                                                                                                |
| Is it a fresh idea? | It does not wait for a dispute. It answers for real plans before anyone signs, lists what the agent never mentioned, and counts the days left to get out                                                                                                                                       |
| Is it polished?     | Someone who cannot read English gets every line, voice and message in their own language. When the app is not sure, it says so, and it never calls anyone a liar                                                                                                                               |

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

The answers for real plans come from `src/features/plans/publicPlans.ts`. Each plan was checked in the insurer's own public document, and has its UIN, the day it was read and a link to that document. No model writes these answers.

Someone who already has the policy can enter the day they got it. The page counts the days left in the 30-day free look period, when a life or health policy can be returned, and fills in a cancellation letter with the policy lines that disagree with the agent. Plain code does this with fixed sentences, so no model can add anything to the letter. The count follows [IRDAI's 2024 circular](https://taxguru.in/wp-content/uploads/2024/06/Master-Circular-is-issued-under-the-provisions-Of-Section-34.pdf), and takes the day of receipt as day 1 to be careful.

A promise is dropped if its words are not in the transcript, and a contradiction is only shown with the policy line behind it.

## How accurate it is

`fixtures/accuracyCases.ts` and `fixtures/healthCases.ts` hold 88 things an agent might say about the two made-up policies: for each policy, two lies and two honest statements in each of the 11 languages. They were written before the first run and never used to shape a prompt.

| How it was said                                    | Lies caught | Honest statements called a lie |
| -------------------------------------------------- | ----------- | ------------------------------ |
| Typed, 26 December 2026                            | 44 of 44    | 0 of 44                        |
| Spoken, 28 December 2026                           | 43 of 44    | 0 of 44                        |
| Spoken with other people talking, 28 December 2026 | 43 of 44    | 0 of 44                        |

The one it missed, both times, was a Marathi agent calling a health policy savings that come back with interest. The app said it was not sure, and did not agree with him.

This is a small test that we wrote ourselves. The statements are short, the voices were made with Bulbul, and the people in the background are 10 decibels quieter than the agent. Real sales talk is longer and messier, and in a long pitch the model sometimes leaves a statement out. Run it yourself with `npm run accuracy` and `npm run spoken-accuracy`.

The Bengali and Hindi on the site were read through by a person. The other languages were only checked by translating them back to English.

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

| Command                   | What it does                                             |
| ------------------------- | -------------------------------------------------------- |
| `npm run check`           | Format, lint, types, tests and build                     |
| `npm run e2e`             | Full flow in a real browser, with a faked API            |
| `npm run hello`           | One call to check that your API key works                |
| `npm run accuracy`        | Counts lies caught and false alarms, using live calls    |
| `npm run spoken-accuracy` | The same statements spoken aloud, clearly and in a crowd |
| `npm run lie-test`        | Checks real recordings, using live calls                 |
| `npm run speak-test`      | Saves the voice in every language, using live calls      |
| `npm run message-test`    | Writes the message in every language, using live calls   |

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
