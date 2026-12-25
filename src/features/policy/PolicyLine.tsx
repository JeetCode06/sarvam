import type { PolicyFact } from "@/features/verdict/types";

interface PolicyLineProps {
  fact: PolicyFact;
  isLit?: boolean;
}

export function PolicyLine({ fact, isLit = false }: Readonly<PolicyLineProps>) {
  return (
    <p className="flex justify-between gap-6 text-xl">
      <span>{isLit ? <mark>{fact.line}</mark> : fact.line}</span>
      <span className="shrink-0 text-lg">Page {fact.page}</span>
    </p>
  );
}
