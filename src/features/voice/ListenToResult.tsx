import { Button } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import { LanguagePicker } from "./LanguagePicker";
import type { LanguageCode, SpeechStyle } from "./languages";
import { useSpokenSummary } from "./useSpokenSummary";
import type { SpokenReport } from "./writeScript";

interface ListenToResultProps {
  report: SpokenReport;
  language: LanguageCode;
  onChooseLanguage: (language: LanguageCode) => void;
}

export function ListenToResult(props: Readonly<ListenToResultProps>) {
  const { report, language, onChooseLanguage } = props;
  const { voice, speak } = useSpokenSummary(report);
  const isLoading = voice.name === "loading";

  return (
    <section aria-label="Hear the result" className="max-w-xl">
      <div className="flex flex-wrap items-end gap-4">
        <LanguagePicker
          label="Hear this in"
          language={language}
          onChoose={onChooseLanguage}
        />
        <Button
          onClick={() => speak(language, "everyday")}
          disabled={isLoading}
        >
          {isLoading ? "Preparing the voice" : "Listen"}
        </Button>
      </div>
      {voice.name === "ready" && voice.language === language && (
        <>
          <Player audio={voice.audio} text={voice.text} lang={language} />
          {language !== "en-IN" && (
            <StyleSwitch
              style={voice.style}
              onSwitch={(style) => speak(language, style)}
            />
          )}
        </>
      )}
      <Problem message={voice.name === "idle" ? voice.problem : undefined} />
    </section>
  );
}

interface StyleSwitchProps {
  style: SpeechStyle;
  onSwitch: (style: SpeechStyle) => void;
}

function StyleSwitch({ style, onSwitch }: Readonly<StyleSwitchProps>) {
  const isFormal = style === "formal";
  return (
    <Button
      look="link"
      onClick={() => onSwitch(isFormal ? "everyday" : "formal")}
    >
      {isFormal
        ? "Hear it in everyday words"
        : "Hard to follow? Hear it with fewer English words"}
    </Button>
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
