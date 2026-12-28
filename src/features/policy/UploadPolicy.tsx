import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { FilePicker } from "@/shared/FilePicker";
import { PenLine } from "@/shared/PenLine";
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

  if (isReading) {
    return (
      <div role="status">
        <p className="text-2xl font-semibold">{text.reading}</p>
        <PenLine />
      </div>
    );
  }
  return (
    <div className="max-w-xl text-lg">
      <FilePicker
        label={text.choose}
        icon="camera"
        accept="application/pdf,image/jpeg,image/png"
        multiple
        onPick={upload}
      />
      <Problem name={problem} language={language} />
      <p className="mt-5">{text.help}</p>
      <p className="mt-3">{text.cover}</p>
      <a
        href="/sample-policy.pdf"
        download
        className="mt-3 inline-block py-2 underline underline-offset-4 hover:decoration-2"
      >
        {text.download}
      </a>
    </div>
  );
}
