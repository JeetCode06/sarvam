import { Button } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import { VOICE_LABELS } from "./labels";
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
  const labels = VOICE_LABELS[language];

  return (
    <section aria-label="Hear the result" className="max-w-xl">
      <div className="flex flex-wrap items-end gap-4">
        <LanguagePicker
          label="Hear this in"
          language={language}
          onChoose={onChooseLanguage}
        />
        <Button
          lang={language}
          onClick={() => speak(language, "everyday")}
          disabled={isLoading}
        >
          {isLoading ? labels.preparing : labels.listen}
        </Button>
      </div>
      {voice.name === "ready" && voice.language === language && (
        <>
          <Player audio={voice.audio} text={voice.text} language={language} />
          {language !== "en-IN" && (
            <StyleSwitch
              style={voice.style}
              language={language}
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
  language: LanguageCode;
  onSwitch: (style: SpeechStyle) => void;
}

function StyleSwitch({
  style,
  language,
  onSwitch,
}: Readonly<StyleSwitchProps>) {
  const isFormal = style === "formal";
  const { toEveryday, toFormal } = VOICE_LABELS[language];
  return (
    <Button
      look="link"
      lang={language}
      onClick={() => onSwitch(isFormal ? "everyday" : "formal")}
    >
      {isFormal ? toEveryday : toFormal}
    </Button>
  );
}

/** The words are shown too, for anyone who cannot hear the voice. */
function Player({
  audio,
  text,
  language,
}: Readonly<{ audio: string; text: string; language: LanguageCode }>) {
  return (
    <div className="mt-5">
      <audio
        controls
        autoPlay
        src={`data:audio/mpeg;base64,${audio}`}
        aria-label="The result, read aloud"
        className="w-full"
      />
      <details lang={language} className="mt-3 text-lg">
        <summary className="cursor-pointer py-2">
          {VOICE_LABELS[language].readAlong}
        </summary>
        <p className="mt-2 text-xl">{text}</p>
      </details>
    </div>
  );
}
