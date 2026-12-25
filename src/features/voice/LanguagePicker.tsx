import { useId } from "react";
import { LANGUAGE_CODES, LANGUAGE_NAMES, type LanguageCode } from "./languages";

interface LanguagePickerProps {
  label: string;
  language: LanguageCode;
  onChoose: (language: LanguageCode) => void;
}

export function LanguagePicker({
  label,
  language,
  onChoose,
}: Readonly<LanguagePickerProps>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-lg">
        {label}
      </label>
      <select
        id={id}
        value={language}
        onChange={({ target }) => onChoose(target.value as LanguageCode)}
        className="mt-1 h-15 border-2 border-ink bg-paper px-3 text-xl"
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
