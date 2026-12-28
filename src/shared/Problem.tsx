import { useEffect, useRef } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { ProblemName } from "./problems";

interface ProblemProps {
  name?: ProblemName;
  language: LanguageCode;
}

/** An error the visitor can act on. Red text stays on white to be readable. */
export function Problem({ name, language }: Readonly<ProblemProps>) {
  const box = useRef<HTMLDivElement>(null);

  // The page may have grown or shrunk meanwhile, so bring the message to them.
  useEffect(() => {
    if (name) {
      box.current?.scrollIntoView({ block: "center" });
    }
  }, [name]);

  return (
    <div role="alert" ref={box}>
      {name && (
        <p className="mt-5 max-w-md border-l-4 border-correction bg-paper px-4 py-3 text-lg text-correction">
          {PAGE_TEXT[language].problems[name]}
        </p>
      )}
    </div>
  );
}
