import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { Mode } from "./modes";

/** The first page: a ready example, or the visitor's own papers. */
export function ChooseMode({ language }: Readonly<{ language: LanguageCode }>) {
  const { start } = PAGE_TEXT[language];
  return (
    <main>
      <div className="px-6 pt-8 pb-14 sm:px-12">
        <h1 className="text-7xl leading-none font-bold sm:text-9xl">
          Likh Ke Do
        </h1>
        <p className="mt-4 max-w-2xl text-2xl text-pretty sm:text-3xl">
          {start.purpose}
        </p>
      </div>
      <div className="grid border-t-2 border-ink lg:grid-cols-2">
        <Choice mode="demo" language={language} />
        <Choice mode="own" language={language} />
      </div>
    </main>
  );
}

const LOOKS: Record<Mode, { side: string; link: string }> = {
  demo: { side: "", link: "bg-stamp text-paper hover:bg-ink" },
  own: { side: "sheet", link: "text-stamp hover:bg-stamp hover:text-paper" },
};

interface ChoiceProps {
  mode: Mode;
  language: LanguageCode;
}

function Choice({ mode, language }: Readonly<ChoiceProps>) {
  const { title, help, open } = PAGE_TEXT[language].choices[mode];
  const { side, link } = LOOKS[mode];
  return (
    <section className={`px-6 py-12 sm:px-12 lg:min-h-96 ${side}`}>
      <h2 className="text-5xl font-bold">{title}</h2>
      <p className="mt-4 max-w-md text-xl">{help}</p>
      <a
        href={`#${mode}`}
        className={`mt-8 inline-block border-2 border-stamp px-6 py-4 text-xl font-semibold ${link}`}
      >
        {open}
      </a>
    </section>
  );
}
