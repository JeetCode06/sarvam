import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { FilePicker } from "@/shared/FilePicker";
import { Problem } from "@/shared/Problem";
import type { OwnPolicy } from "./useOwnPolicy";

interface UploadPolicyProps {
  own: OwnPolicy;
  language: LanguageCode;
}

/** Takes the policy the visitor was sold, as a PDF or photos. */
export function UploadPolicy({ own, language }: Readonly<UploadPolicyProps>) {
  const { upload: text } = PAGE_TEXT[language];
  const { isReading, problem, upload } = own;

  return (
    <div className="mt-6 max-w-xl">
      <p className="text-lg">{text.help}</p>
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
      <a
        href="/sample-policy.pdf"
        download
        className="mt-3 inline-block py-2 text-lg underline underline-offset-4 hover:decoration-2"
      >
        {text.download}
      </a>
    </div>
  );
}
