import { useId } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { ExitText } from "@/features/language/text/PageText";
import type { Policy, PolicyFact } from "@/features/verdict/types";
import {
  daysLeft,
  isFuture,
  lastDayToReturn,
  todayInIndia,
  writeDay,
} from "./freeLook";
import { Letter } from "./Letter";

interface ReturnPolicyProps {
  policy: Policy;
  /** What the policy says where the agent said something else. */
  against: PolicyFact[];
  /** The day the policy arrived, or nothing yet. */
  received: string;
  onReceive: (day: string) => void;
  language: LanguageCode;
}

/** For someone who already has the policy: is there still time to return it? */
export function ReturnPolicy(props: Readonly<ReturnPolicyProps>) {
  const { policy, against, received, onReceive, language } = props;
  const { exit } = PAGE_TEXT[language];
  const id = useId();
  const today = todayInIndia();
  const isPast = received !== "" && !isFuture(received, today);
  const canReturn = isPast && daysLeft(received, today) >= 0;

  return (
    <section
      aria-labelledby="exit-title"
      className="grid border-t-2 border-ink lg:grid-cols-2"
    >
      <div className="px-6 py-10 sm:px-12">
        <h2 id="exit-title" className="text-4xl leading-tight font-bold">
          {exit.title}
        </h2>
        <label htmlFor={id} className="mt-6 block text-xl font-semibold">
          {exit.received}
        </label>
        <input
          id={id}
          type="date"
          max={today}
          value={received}
          onChange={({ target }) => onReceive(target.value)}
          className="mt-2 border-2 border-ink bg-paper px-4 py-3 text-xl"
        />
      </div>
      <div className="sheet px-6 py-10 sm:px-12">
        <p role="status" className="text-3xl leading-tight font-bold">
          {received && sayTimeLeft(received, today, { exit, language })}
        </p>
        <p className="mt-3 max-w-xl text-lg">{exit.help}</p>
        {received && <p className="mt-3 max-w-xl text-lg">{exit.careful}</p>}
        {canReturn && (
          <Letter
            key={received}
            facts={{ policy, against, received }}
            language={language}
          />
        )}
      </div>
    </section>
  );
}

function sayTimeLeft(
  received: string,
  today: string,
  { exit, language }: { exit: ExitText; language: LanguageCode },
): string {
  if (isFuture(received, today)) {
    return exit.future;
  }
  const days = daysLeft(received, today);
  if (days < 0) {
    return exit.over;
  }
  return days === 0
    ? exit.lastDay
    : exit.daysLeft(days, writeDay(lastDayToReturn(received), language));
}
