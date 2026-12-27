import type { SubmitEvent } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PolicyKind } from "@/features/policy/terms";
import { Button } from "@/shared/Button";
import { EXAMPLE_PITCHES } from "./examples";
import { MAX_TYPED_LENGTH } from "./limits";

interface TypePitchProps {
  language: LanguageCode;
  /** Decides which example fits. */
  kind: PolicyKind;
  pitch: string;
  onChange: (pitch: string) => void;
  onSubmit: (pitch: string) => void;
}

export function TypePitch(props: Readonly<TypePitchProps>) {
  const { language, kind, pitch, onChange, onSubmit } = props;
  const { start: text } = PAGE_TEXT[language];

  function submit(event: SubmitEvent): void {
    event.preventDefault();
    if (pitch.trim()) {
      onSubmit(pitch.trim());
    }
  }

  return (
    <form onSubmit={submit} className="max-w-xl">
      <label htmlFor="pitch" className="text-lg">
        {text.typeLabel}
      </label>
      <textarea
        id="pitch"
        required
        rows={6}
        maxLength={MAX_TYPED_LENGTH}
        value={pitch}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 mb-3 block w-full border-2 border-ink bg-paper p-4 text-xl text-ballpoint"
      />
      <div className="mb-5">
        <Button
          look="link"
          onClick={() => onChange(EXAMPLE_PITCHES[kind][language])}
        >
          {text.fillExample}
        </Button>
      </div>
      <Button type="submit">{text.check}</Button>
    </form>
  );
}
