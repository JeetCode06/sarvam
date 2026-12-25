import type { LanguageCode, SpeechStyle } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PageText } from "@/features/language/text/PageText";
import type { PolicyTerms } from "@/features/policy/terms";
import { Button } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import { useSpokenSummary } from "./useSpokenSummary";
import type { SpokenReport } from "./writeScript";

interface ListenToResultProps {
  report: SpokenReport;
  terms: PolicyTerms;
  language: LanguageCode;
}

export function ListenToResult({
  report,
  terms,
  language,
}: Readonly<ListenToResultProps>) {
  const { voice, speak } = useSpokenSummary(report, terms);
  const isLoading = voice.name === "loading";
  const text = PAGE_TEXT[language];

  return (
    <div className="max-w-xl">
      <Button onClick={() => speak(language, "everyday")} disabled={isLoading}>
        {isLoading ? text.preparing : text.listen}
      </Button>
      {voice.name === "ready" && voice.language === language && (
        <>
          <Player audio={voice.audio} words={voice.text} text={text} />
          {language !== "en-IN" && (
            <StyleSwitch
              style={voice.style}
              text={text}
              onSwitch={(style) => speak(language, style)}
            />
          )}
        </>
      )}
      <Problem
        name={voice.name === "idle" ? voice.problem : undefined}
        language={language}
      />
    </div>
  );
}

interface StyleSwitchProps {
  style: SpeechStyle;
  text: PageText;
  onSwitch: (style: SpeechStyle) => void;
}

function StyleSwitch({ style, text, onSwitch }: Readonly<StyleSwitchProps>) {
  const isFormal = style === "formal";
  return (
    <Button
      look="link"
      onClick={() => onSwitch(isFormal ? "everyday" : "formal")}
    >
      {isFormal ? text.toEveryday : text.toFormal}
    </Button>
  );
}

interface PlayerProps {
  audio: string;
  words: string;
  text: PageText;
}

/** The words are shown too, for anyone who cannot hear the voice. */
function Player({ audio, words, text }: Readonly<PlayerProps>) {
  return (
    <div className="mt-5">
      <audio
        controls
        autoPlay
        src={`data:audio/mpeg;base64,${audio}`}
        aria-label={text.voice}
        className="w-full"
      />
      <details className="mt-3 text-lg">
        <summary className="cursor-pointer py-2">{text.readAlong}</summary>
        <p className="mt-2 text-xl">{words}</p>
      </details>
    </div>
  );
}
