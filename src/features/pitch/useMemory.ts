import { useState } from "react";

/** What the visitor told us. A failed check must not lose any of it. */
export function useMemory() {
  const [typed, setTyped] = useState<string>();
  /** Which of the common promises were tapped, by position. */
  const [tapped, setTapped] = useState<number[]>([]);
  /** The day the policy arrived. The result asks for it too. */
  const [received, setReceived] = useState("");

  function forgetWords(): void {
    setTyped((text) => text && "");
    setTapped([]);
  }

  return {
    typed,
    setTyped,
    tapped,
    setTapped,
    received,
    setReceived,
    forgetWords,
  };
}
