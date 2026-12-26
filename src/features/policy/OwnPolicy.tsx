import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { Button } from "@/shared/Button";
import { FilePicker } from "@/shared/FilePicker";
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
        <FilePicker
          label={text.choose}
          accept="application/pdf,image/jpeg,image/png"
          multiple
          onPick={upload}
        />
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
