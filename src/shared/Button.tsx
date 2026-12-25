import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & {
  look?: "stamp" | "link";
};

const LOOKS = {
  stamp:
    "bg-stamp px-6 py-4 text-xl font-semibold text-paper hover:bg-ink disabled:bg-ink",
  link: "py-2 text-lg underline underline-offset-4 hover:decoration-2",
};

export function Button({ look = "stamp", ...props }: Readonly<ButtonProps>) {
  return (
    <button
      type="button"
      className={`cursor-pointer disabled:cursor-wait ${LOOKS[look]}`}
      {...props}
    />
  );
}
