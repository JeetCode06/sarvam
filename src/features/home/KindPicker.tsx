import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { POLICY_KINDS, type PolicyKind } from "@/features/policy/terms";

interface KindPickerProps {
  kind: PolicyKind;
  onChoose: (kind: PolicyKind) => void;
  language: LanguageCode;
}

/** Switches the demo between a life policy and a health policy. */
export function KindPicker(props: Readonly<KindPickerProps>) {
  const { kind, onChoose, language } = props;
  const { kinds } = PAGE_TEXT[language].demo;
  return (
    <div className="mb-5 flex sm:mb-8 flex-wrap gap-x-8 gap-y-2">
      {POLICY_KINDS.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === kind}
          onClick={() => onChoose(name)}
          className="border-b-4 border-transparent py-2 text-xl font-semibold hover:border-ink/30 aria-pressed:border-ink"
        >
          {kinds[name]}
        </button>
      ))}
    </div>
  );
}
