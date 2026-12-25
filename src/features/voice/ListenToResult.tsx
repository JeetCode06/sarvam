import { useState } from "react";
import { Button } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import { LANGUAGE_CODES, LANGUAGE_NAMES, type LanguageCode } from "./languages";
import { useSpokenSummary } from "./useSpokenSummary";
import type { SpokenReport } from "./writeScript";

interface ListenToResultProps {
  report: SpokenReport;
  firstLanguage: LanguageCode;
}

export function ListenToResult({
  report,
  firstLanguage,
}: Readonly<ListenToResultProps>) {
  const [language, setLanguage] = useState(firstLanguage);
  const { voice, speak, clear } = useSpokenSummary(report);
  const isLoading = voice.name === "loading";

  function choose(chosen: LanguageCode): void {
    setLanguage(chosen);
    clear();
  }

  return (
    <section aria-label="Hear the result" className="max-w-xl">
      <div className="flex flex-wrap items-end gap-4">
        <LanguagePicker
          language={language}
          onChoose={choose}
          isDisabled={isLoading}
        />
        <Button onClick={() => speak(language)} disabled={isLoading}>
          {isLoading ? "Preparing the voice" : "Listen"}
        </Button>
      </div>
      {voice.name === "ready" && (
        <Player audio={voice.audio} text={voice.text} lang={voice.language} />
      )}
      <Problem message={voice.name === "idle" ? voice.problem : undefined} />
    </section>
  );
}

interface LanguagePickerProps {
  language: LanguageCode;
  onChoose: (language: LanguageCode) => void;
  isDisabled: boolean;
}

function LanguagePicker({
  language,
  onChoose,
  isDisabled,
}: Readonly<LanguagePickerProps>) {
  return (
    <div>
      <label htmlFor="voice-language" className="block text-lg">
        Hear this in
      </label>
      <select
        id="voice-language"
        value={language}
        disabled={isDisabled}
        onChange={({ target }) => onChoose(target.value as LanguageCode)}
        className="mt-1 h-15 border-2 border-ink bg-paper px-3 text-xl"
      >
        {LANGUAGE_CODES.map((code) => (
          <option key={code} value={code}>
            {LANGUAGE_NAMES[code]}
          </option>
        ))}
      </select>
    </div>
  );
}

/** The words are shown too, for anyone who cannot hear the voice. */
function Player({
  audio,
  text,
  lang,
}: Readonly<{ audio: string; text: string; lang: string }>) {
  return (
    <div className="mt-5">
      <audio
        controls
        autoPlay
        src={`data:audio/mpeg;base64,${audio}`}
        aria-label="The result, read aloud"
        className="w-full"
      />
      <details className="mt-3 text-lg">
        <summary className="cursor-pointer py-2">Read what it says</summary>
        <p lang={lang} className="mt-2 text-xl">
          {text}
        </p>
      </details>
    </div>
  );
}
