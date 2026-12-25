import type { CSSProperties } from "react";
import { PolicyLine } from "@/features/policy/PolicyLine";
import { groupDigits } from "@/shared/groupDigits";
import type { CheckedPromise, Verdict } from "./types";

const VERDICTS: Record<
  Verdict,
  { mark: string; label: string; help?: string }
> = {
  matches: { mark: "✓", label: "The paper agrees" },
  contradicts: { mark: "✗", label: "The paper disagrees" },
  not_in_paper: {
    mark: "–",
    label: "Not in the paper",
    help: "The policy never mentions this. Ask for it in writing.",
  },
  not_sure: {
    mark: "?",
    label: "We are not sure",
    help: "We could not match this with confidence. Read the policy yourself.",
  },
};

interface VerdictRowProps {
  checked: CheckedPromise;
  position: number;
}

export function VerdictRow({ checked, position }: Readonly<VerdictRowProps>) {
  const { promise, verdict, facts } = checked;
  const { mark, label, help } = VERDICTS[verdict];
  const isWrong = verdict === "contradicts";

  return (
    <li
      className="grid border-t border-ink/30 lg:grid-cols-2"
      style={{ "--row": position } as CSSProperties}
    >
      <div className="px-6 py-7 sm:px-12">
        <blockquote className="text-2xl text-ballpoint">
          <span className={isWrong ? "struck" : undefined}>
            {promise.quote}
          </span>
        </blockquote>
        <p className="mt-3 max-w-prose text-lg">
          {groupDigits(promise.meaningInEnglish)}
        </p>
      </div>
      <div className="sheet px-6 py-7 sm:px-12">
        <h3
          className={`text-2xl font-semibold ${isWrong ? "text-correction" : ""}`}
        >
          <span aria-hidden="true" className="mr-3 inline-block w-5">
            {mark}
          </span>
          {label}
        </h3>
        <div className="mt-3 space-y-3 pl-8">
          {facts.map((fact) => (
            <PolicyLine key={fact.id} fact={fact} isLit={isWrong} />
          ))}
          {help && <p className="text-lg">{help}</p>}
        </div>
      </div>
    </li>
  );
}
