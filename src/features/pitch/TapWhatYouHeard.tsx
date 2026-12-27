import { useState } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PolicyKind } from "@/features/policy/terms";
import { Button } from "@/shared/Button";

interface TapWhatYouHeardProps {
  kind: PolicyKind;
  language: LanguageCode;
  onCheck: (pitch: string) => void;
}

/** Few people have a recording, but most remember what they were told. */
export function TapWhatYouHeard(props: Readonly<TapWhatYouHeardProps>) {
  const { kind, language, onCheck } = props;
  // Positions, so that a change of language keeps what was tapped.
  const [tapped, setTapped] = useState<number[]>([]);
  const { told, start } = PAGE_TEXT[language];
  const lines = told.lines[kind];

  function toggle(position: number): void {
    setTapped((now) =>
      now.includes(position)
        ? now.filter((other) => other !== position)
        : [...now, position],
    );
  }

  return (
    <section aria-labelledby="told-title" className="max-w-xl">
      <h2 id="told-title" className="text-4xl leading-tight font-bold">
        {told.title}
      </h2>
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
            onCheck(lines.filter((_, i) => tapped.includes(i)).join(" "))
          }
        >
          {start.check}
        </Button>
      )}
    </section>
  );
}
