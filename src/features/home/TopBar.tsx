import { LanguagePicker } from "@/features/language/LanguagePicker";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { MODES, START_LINK, type Mode } from "./modes";

interface TopBarProps {
  mode?: Mode;
  language: LanguageCode;
  onChooseLanguage: (language: LanguageCode) => void;
}

/** On every page, so that the other mode is always one tap away. */
export function TopBar(props: Readonly<TopBarProps>) {
  const { mode, language, onChooseLanguage } = props;
  return (
    <header className="flex flex-wrap items-center gap-x-10 gap-y-4 px-6 pt-5 sm:px-12 sm:pt-8">
      {mode && <ModeLinks mode={mode} language={language} />}
      <div className="ml-auto">
        <LanguagePicker language={language} onChoose={onChooseLanguage} />
      </div>
    </header>
  );
}

interface ModeLinksProps {
  mode: Mode;
  language: LanguageCode;
}

function ModeLinks({ mode, language }: Readonly<ModeLinksProps>) {
  const { modes } = PAGE_TEXT[language];
  return (
    <>
      <a href={START_LINK} className="text-2xl font-bold">
        Likh Ke Do
      </a>
      <nav className="order-last flex w-full sm:order-none sm:w-auto">
        {MODES.map((name) => (
          <a
            key={name}
            href={`#${name}`}
            aria-current={name === mode ? "page" : undefined}
            className="-ml-0.5 flex flex-1 items-center justify-center border-2 border-stamp px-2 py-2 text-center leading-tight font-semibold text-stamp first:ml-0 sm:flex-none sm:px-4 sm:text-lg hover:underline aria-[current=page]:bg-stamp aria-[current=page]:text-paper"
          >
            {modes[name]}
          </a>
        ))}
      </nav>
    </>
  );
}
