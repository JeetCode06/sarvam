import { useId, type ChangeEvent } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { Button } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import type { ChosenPolicy } from "./usePolicy";

interface OwnPolicyProps {
  chosen: ChosenPolicy;
  language: LanguageCode;
}

/** Lets the visitor use the policy they were sold instead of the example. */
export function OwnPolicy({ chosen, language }: Readonly<OwnPolicyProps>) {
  const { upload: text } = PAGE_TEXT[language];
  const { isOwn, isReading, problem, upload, showExample } = chosen;

  return (
    <section className="mt-10 max-w-xl">
      <h3 className="text-2xl font-semibold">{text.title}</h3>
      <p className="mt-2 text-lg">{text.help}</p>
      <p className="mt-2 text-lg">{text.cover}</p>
      {isReading ? (
        <p role="status" className="mt-5 text-xl font-semibold">
          {text.reading}
        </p>
      ) : (
        <FilePicker label={text.choose} onPick={upload} />
      )}
      <Problem name={problem} language={language} />
      <div className="mt-3">
        {isOwn ? (
          <Button look="link" onClick={showExample}>
            {text.sample}
          </Button>
        ) : (
          <a
            href="/sample-policy.pdf"
            download
            className="inline-block py-2 text-lg underline underline-offset-4 hover:decoration-2"
          >
            {text.download}
          </a>
        )}
      </div>
    </section>
  );
}

interface FilePickerProps {
  label: string;
  onPick: (files: File[]) => void;
}

/** The browser's own file button cannot be translated, so a label stands in. */
function FilePicker({ label, onPick }: Readonly<FilePickerProps>) {
  const id = useId();

  function pick({ target }: ChangeEvent<HTMLInputElement>): void {
    const files = [...(target.files ?? [])];
    // Lets the visitor pick the same file again after a problem.
    target.value = "";
    if (files.length > 0) {
      onPick(files);
    }
  }

  return (
    <div className="mt-5">
      <input
        id={id}
        type="file"
        multiple
        accept="application/pdf,image/jpeg,image/png"
        onChange={pick}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className="inline-block cursor-pointer border-2 border-stamp px-6 py-3 text-xl font-semibold text-stamp peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-stamp hover:bg-stamp hover:text-paper"
      >
        {label}
      </label>
    </div>
  );
}
