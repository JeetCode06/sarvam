import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { kindOf, type PolicyTerms } from "@/features/policy/terms";
import { Button } from "@/shared/Button";
import type { PitchCheck } from "./usePitchCheck";

interface TapWhatYouHeardProps {
  check: PitchCheck;
  terms: PolicyTerms;
  language: LanguageCode;
}

/** Few people have a recording, but most remember what they were told. */
export function TapWhatYouHeard(props: Readonly<TapWhatYouHeardProps>) {
  const { check, terms, language } = props;
  const { tapped, setTapped, checkText } = check;
  const { told, start } = PAGE_TEXT[language];
  const lines = told.lines[kindOf(terms)];

  function toggle(position: number): void {
    setTapped((now) =>
      now.includes(position)
        ? now.filter((other) => other !== position)
        : [...now, position],
    );
  }

  return (
    <>
      <p className="mt-3 text-xl">{told.help}</p>
      <ul className="mt-5 mb-6">
        {lines.map((line, position) => (
          <li key={line} className="-mt-0.5">
            <button
              type="button"
              aria-pressed={tapped.includes(position)}
              onClick={() => toggle(position)}
              className="w-full cursor-pointer border-2 border-ink bg-paper px-5 py-4 text-left text-xl text-ballpoint hover:underline aria-pressed:bg-ballpoint aria-pressed:text-paper"
            >
              {line}
            </button>
          </li>
        ))}
      </ul>
      {tapped.length > 0 && (
        <Button
          onClick={() =>
            checkText(
              lines.filter((_, i) => tapped.includes(i)).join(" "),
              terms,
            )
          }
        >
          {start.check}
        </Button>
      )}
    </>
  );
}
