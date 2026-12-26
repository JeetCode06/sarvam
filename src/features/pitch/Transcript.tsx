import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { joinWords, type Turn } from "./turns";

interface TranscriptProps {
  turns: Turn[];
  language: LanguageCode;
}

/** Names the speakers only when there was more than one. */
export function Transcript({ turns, language }: Readonly<TranscriptProps>) {
  const { call } = PAGE_TEXT[language];
  if (turns.every(({ isAgent }) => isAgent)) {
    return <p className="text-ballpoint">{joinWords(turns)}</p>;
  }

  return (
    <dl>
      {turns.map(({ isAgent, text }, index) => (
        <div key={`${index}-${text}`} className="mt-3 first:mt-0">
          <dt className="text-base font-semibold">
            {isAgent ? call.agent : call.customer}
          </dt>
          <dd className={isAgent ? "text-ballpoint" : undefined}>{text}</dd>
        </div>
      ))}
    </dl>
  );
}
