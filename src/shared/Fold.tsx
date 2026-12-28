import type { ReactNode } from "react";

interface FoldProps {
  title: string;
  children: ReactNode;
}

/** Something fewer people need, kept one tap away. */
export function Fold({ title, children }: Readonly<FoldProps>) {
  return (
    <details className="group border-b border-ink/30">
      <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-2xl font-semibold hover:underline">
        {title}
        <span
          aria-hidden="true"
          className="text-4xl leading-none font-normal group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="pb-8">{children}</div>
    </details>
  );
}
