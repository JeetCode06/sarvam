import { useState } from "react";
import { Button } from "./Button";

interface CopyButtonProps {
  words: string;
  text: Record<"copy" | "copied" | "copyBlocked", string>;
}

export function CopyButton({ words, text }: Readonly<CopyButtonProps>) {
  const [label, setLabel] = useState<keyof typeof text>("copy");

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(words);
      setLabel("copied");
    } catch {
      setLabel("copyBlocked");
    }
  }

  return (
    <Button look="link" onClick={copy}>
      <span aria-live="polite">{text[label]}</span>
    </Button>
  );
}
