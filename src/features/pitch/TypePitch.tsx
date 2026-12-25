import { useState, type SubmitEvent } from "react";
import { Button } from "@/shared/Button";
import { EXAMPLE_PITCHES } from "./examples";
import { MAX_TRANSCRIPT_LENGTH } from "./limits";

interface TypePitchProps {
  onTyped: (pitch: string) => void;
}

export function TypePitch({ onTyped }: Readonly<TypePitchProps>) {
  const [pitch, setPitch] = useState("");

  function submit(event: SubmitEvent): void {
    event.preventDefault();
    if (pitch.trim()) {
      onTyped(pitch.trim());
    }
  }

  return (
    <form onSubmit={submit} className="max-w-xl">
      <label htmlFor="pitch" className="text-lg">
        What the agent says, in any Indian language or English
      </label>
      <textarea
        id="pitch"
        required
        rows={6}
        maxLength={MAX_TRANSCRIPT_LENGTH}
        value={pitch}
        onChange={(event) => setPitch(event.target.value)}
        className="mt-2 mb-3 block w-full border-2 border-ink bg-paper p-4 text-xl text-ballpoint"
      />
      <Examples onChoose={setPitch} />
      <Button type="submit">Check this pitch</Button>
    </form>
  );
}

function Examples({
  onChoose,
}: Readonly<{ onChoose: (pitch: string) => void }>) {
  return (
    <div className="mb-5 flex flex-wrap items-baseline gap-x-5">
      <span className="text-lg">Fill in an example:</span>
      {EXAMPLE_PITCHES.map(({ language, text }) => (
        <Button key={language} look="link" onClick={() => onChoose(text)}>
          {language}
        </Button>
      ))}
    </div>
  );
}
