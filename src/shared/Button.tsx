import type { ComponentProps } from "react";
import { Icon, type IconName } from "./Icon";

type Look = "stamp" | "link";

const LOOKS: Record<Look, string> = {
  stamp:
    "bg-stamp px-6 py-4 text-xl font-semibold text-paper hover:bg-ink disabled:bg-ink",
  link: "py-2 text-lg underline underline-offset-4 hover:decoration-2",
};

type ButtonProps = ComponentProps<"button"> & {
  look?: Look;
  icon?: IconName;
};

export function Button(props: Readonly<ButtonProps>) {
  const { look = "stamp", icon, children, ...rest } = props;
  return (
    <button
      type="button"
      className={`inline-flex cursor-pointer items-center gap-3 text-left disabled:cursor-wait ${LOOKS[look]}`}
      {...rest}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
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
