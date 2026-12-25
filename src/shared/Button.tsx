import type { ComponentProps } from "react";

type Look = "stamp" | "link";

const LOOKS: Record<Look, string> = {
  stamp:
    "bg-stamp px-6 py-4 text-xl font-semibold text-paper hover:bg-ink disabled:bg-ink",
  link: "py-2 text-lg underline underline-offset-4 hover:decoration-2",
};

type ButtonProps = ComponentProps<"button"> & { look?: Look };

export function Button({ look = "stamp", ...props }: Readonly<ButtonProps>) {
  return (
    <button
      type="button"
      className={`cursor-pointer disabled:cursor-wait ${LOOKS[look]}`}
      {...props}
    />
  );
}

/** A link to another site that looks like the main button. */
export function StampLink({
  href,
  children,
}: Readonly<{ href: string; children: string }>) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-block ${LOOKS.stamp}`}
    >
      {children}
    </a>
  );
}
