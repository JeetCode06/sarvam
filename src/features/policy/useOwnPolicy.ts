import { useState } from "react";
import { problemIn } from "@/shared/post";
import type { ProblemName } from "@/shared/problems";
import { pagesOfFiles, type FindPage } from "./policySource";
import { sendPolicy } from "./sendPolicy";
import type { PolicyTerms } from "./terms";

interface ReadPolicy {
  terms: PolicyTerms;
  findPage: FindPage;
}

/** The policy the visitor uploads. There is none until they do. */
export function useOwnPolicy() {
  const [policy, setPolicy] = useState<ReadPolicy>();
  const [isReading, setIsReading] = useState(false);
  const [problem, setProblem] = useState<ProblemName>();

  async function upload(files: File[]): Promise<void> {
    setIsReading(true);
    setProblem(undefined);
    try {
      const terms = await sendPolicy(files);
      setPolicy({ terms, findPage: pagesOfFiles(files) });
    } catch (error) {
      setProblem(problemIn(error));
    } finally {
      setIsReading(false);
    }
  }

  return {
    ...policy,
    isReading,
    problem,
    upload,
    clear: () => setPolicy(undefined),
  };
}

export type OwnPolicy = ReturnType<typeof useOwnPolicy>;
