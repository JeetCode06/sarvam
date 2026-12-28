import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { Mode } from "./modes";

/** The first page: before signing, after the papers arrive, or a demo. */
export function ChooseMode({ language }: Readonly<{ language: LanguageCode }>) {
  const { start, choices } = PAGE_TEXT[language];
  return (
    <main>
      <div className="grid items-end gap-x-12 gap-y-5 px-6 pt-2 pb-7 sm:px-12 sm:pt-6 sm:pb-12 lg:grid-cols-2">
        <div>
          <h1 className="text-6xl leading-none font-bold sm:text-9xl">
            Likh Ke Do
          </h1>
          <p className="mt-3 max-w-2xl text-xl text-pretty sm:text-2xl">
            {start.purpose}
          </p>
        </div>
        <Example language={language} />
      </div>
      <div className="grid border-t-2 border-ink lg:grid-cols-2">
        <Choice mode="ask" language={language} />
        <Choice mode="own" language={language} />
      </div>
      <div className="border-t-2 border-ink px-6 py-8 sm:px-12">
        <h2 className="text-3xl font-bold">{choices.demo.title}</h2>
        <p className="mt-2 max-w-3xl text-xl">
          {choices.demo.help}{" "}
          <a
            href="#demo"
            className="inline-block font-semibold underline underline-offset-4 hover:decoration-2"
          >
            {choices.demo.open}
          </a>
        </p>
      </div>
    </main>
  );
}

/** One lie and the truth, so that nobody has to be told what this is for. */
function Example({ language }: Readonly<{ language: LanguageCode }>) {
  const { agentSaid, paperSays, example } = PAGE_TEXT[language];
  return (
    <dl className="max-w-xl text-xl sm:text-2xl">
      <dt className="text-base sm:text-lg">{agentSaid}</dt>
      <dd className="text-ballpoint">
        <span className="struck">{example.said}</span>
      </dd>
      <dt className="mt-2 text-base sm:mt-4 sm:text-lg">{paperSays}</dt>
      <dd className="font-semibold">{example.paper}</dd>
    </dl>
  );
}

const LOOKS: Record<Exclude<Mode, "demo">, { side: string; link: string }> = {
  ask: { side: "", link: "text-stamp hover:bg-stamp hover:text-paper" },
  own: { side: "sheet", link: "bg-stamp text-paper hover:bg-ink" },
};

interface ChoiceProps {
  mode: keyof typeof LOOKS;
  language: LanguageCode;
}

/** The link covers the whole choice, so a tap anywhere on it works. */
function Choice({ mode, language }: Readonly<ChoiceProps>) {
  const { title, help, open } = PAGE_TEXT[language].choices[mode];
  const { side, link } = LOOKS[mode];
  return (
    <section className={`relative px-6 py-7 sm:px-12 sm:py-10 ${side}`}>
      <h2 className="text-3xl font-bold sm:text-5xl">{title}</h2>
      <p className="mt-2 max-w-md text-lg sm:mt-4 sm:text-xl">{help}</p>
      <a
        href={`#${mode}`}
        className={`mt-4 inline-block border-2 border-stamp px-5 py-3 text-xl font-semibold after:absolute after:inset-0 sm:mt-6 sm:px-6 sm:py-4 ${link}`}
      >
        {open}
      </a>
    </section>
  );
}
