import { useMemo, useState } from "react";
import { problemIn } from "@/shared/post";
import type { ProblemName } from "@/shared/problems";
import { describePolicy } from "./describePolicy";
import type { PolicyTerms } from "./terms";
import { uploadPolicy } from "./uploadPolicy";

/** The policy a pitch is checked against: the example, or the visitor's own. */
export function usePolicy(example: PolicyTerms) {
  const [terms, setTerms] = useState(example);
  const [isReading, setIsReading] = useState(false);
  const [problem, setProblem] = useState<ProblemName>();
  const policy = useMemo(() => describePolicy(terms), [terms]);

  async function upload(files: File[]): Promise<void> {
    setIsReading(true);
    setProblem(undefined);
    try {
      setTerms(await uploadPolicy(files));
    } catch (error) {
      setProblem(problemIn(error));
    } finally {
      setIsReading(false);
    }
  }

  function showExample(): void {
    setTerms(example);
    setProblem(undefined);
  }

  return {
    terms,
    policy,
    isOwn: terms !== example,
    isReading,
    problem,
    upload,
    showExample,
  };
}

export type ChosenPolicy = ReturnType<typeof usePolicy>;
