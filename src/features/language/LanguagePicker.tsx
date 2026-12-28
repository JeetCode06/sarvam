import { useId } from "react";
import { LANGUAGE_CODES, LANGUAGE_NAMES, type LanguageCode } from "./languages";
import { PAGE_TEXT } from "./text";

interface LanguagePickerProps {
  language: LanguageCode;
  onChoose: (language: LanguageCode) => void;
}

export function LanguagePicker({
  language,
  onChoose,
}: Readonly<LanguagePickerProps>) {
  const id = useId();
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="sr-only text-lg sm:not-sr-only">
        {PAGE_TEXT[language].language}
      </label>
      <select
        id={id}
        value={language}
        onChange={({ target }) => onChoose(target.value as LanguageCode)}
        className="h-12 border-2 border-ink bg-paper px-2 text-lg"
      >
        {LANGUAGE_CODES.map((code) => (
          <option key={code} value={code}>
            {LANGUAGE_NAMES[code]}
          </option>
        ))}
      </select>
    </div>
  );
}
