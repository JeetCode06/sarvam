import { useEffect, useState } from "react";
import { MAX_PITCH_SECONDS } from "./limits";

const ONE_SECOND = 1000;

/** Counts the seconds left while the microphone is on. */
export function useCountdown(isRunning: boolean): {
  secondsLeft: number;
  restart: () => void;
} {
  const [secondsLeft, setSecondsLeft] = useState(MAX_PITCH_SECONDS);

  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }
    const tick = setInterval(
      () => setSecondsLeft((seconds) => Math.max(0, seconds - 1)),
      ONE_SECOND,
    );
    return () => clearInterval(tick);
  }, [isRunning]);

  return {
    secondsLeft,
    restart: () => setSecondsLeft(MAX_PITCH_SECONDS),
  };
}
