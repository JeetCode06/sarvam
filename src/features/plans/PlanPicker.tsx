import { useId } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { findPlan, PLAN_IDS, type PlanId } from "./publicPlans";

interface PlanPickerProps {
  plan?: PlanId;
  onChoose: (plan?: PlanId) => void;
  language: LanguageCode;
}

/** The names stay in English, as they are printed on the brochure. */
export function PlanPicker(props: Readonly<PlanPickerProps>) {
  const { plan, onChoose, language } = props;
  const { plans } = PAGE_TEXT[language];
  const id = useId();
  return (
    <div className="mt-6 max-w-md">
      <label htmlFor={id} className="text-xl font-semibold">
        {plans.which}
      </label>
      <select
        id={id}
        value={plan ?? ""}
        onChange={({ target }) =>
          onChoose(PLAN_IDS.find((name) => name === target.value))
        }
        className="mt-2 block h-14 w-full border-2 border-ink bg-paper px-3 text-xl"
      >
        <option value="">{plans.choose}</option>
        {PLAN_IDS.map((name) => (
          <option key={name} value={name}>
            {findPlan(name).name}
          </option>
        ))}
      </select>
    </div>
  );
}
