import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { FilePicker } from "@/shared/FilePicker";

interface UploadCallProps {
  language: LanguageCode;
  onPick: (recording: File) => void;
}

/** For a real conversation, which is longer and has the customer in it too. */
export function UploadCall({ language, onPick }: Readonly<UploadCallProps>) {
  const { call } = PAGE_TEXT[language];
  return (
    <>
      {/* Phones save recordings as audio or as video without a picture. */}
      <FilePicker
        label={call.choose}
        icon="speaker"
        accept="audio/*,video/*"
        onPick={([recording]) => recording && onPick(recording)}
      />
      <p className="mt-4 text-lg">{call.help}</p>
    </>
  );
}
