import { useState } from "react";
import { problemIn } from "@/shared/post";
import type { ProblemName } from "@/shared/problems";
import type { PolicyTerms } from "./terms";
import { sendPolicy } from "./sendPolicy";

/** The policy the visitor uploads. There is none until they do. */
export function useOwnPolicy() {
  const [terms, setTerms] = useState<PolicyTerms>();
  const [isReading, setIsReading] = useState(false);
  const [problem, setProblem] = useState<ProblemName>();

  async function upload(files: File[]): Promise<void> {
    setIsReading(true);
    setProblem(undefined);
    try {
      setTerms(await sendPolicy(files));
    } catch (error) {
      setProblem(problemIn(error));
    } finally {
      setIsReading(false);
    }
  }

  return {
    terms,
    isReading,
    problem,
    upload,
    clear: () => setTerms(undefined),
  };
}

export type OwnPolicy = ReturnType<typeof useOwnPolicy>;
