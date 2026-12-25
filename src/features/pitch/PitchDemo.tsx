"use client";

import { useState } from "react";
import { PolicySheet } from "@/features/policy/PolicySheet";
import { PitchResult } from "@/features/verdict/PitchResult";
import type { Policy } from "@/features/verdict/types";
import { Button } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import { RecordPitch } from "./RecordPitch";
import { TypePitch } from "./TypePitch";
import { usePitchCheck, type Stage } from "./usePitchCheck";

export function PitchDemo({ policy }: Readonly<{ policy: Policy }>) {
  const { stage, checkRecording, checkText, startAgain } = usePitchCheck();
  const [isTyping, setIsTyping] = useState(false);

  if (stage.name === "done") {
    return (
      <PitchResult
        transcript={stage.transcript}
        checked={stage.checked}
        policy={policy}
        onStartAgain={startAgain}
      />
    );
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="px-6 py-10 sm:px-12 lg:py-16">
        <Intro />
        <div className="mt-10">
          {stage.name === "ready" ? (
            <>
              {isTyping ? (
                <TypePitch onTyped={checkText} />
              ) : (
                <RecordPitch onRecorded={checkRecording} />
              )}
              <Problem message={stage.problem} />
              <div className="mt-4">
                <Button look="link" onClick={() => setIsTyping(!isTyping)}>
                  {isTyping ? "Record it instead" : "Type it instead"}
                </Button>
              </div>
            </>
          ) : (
            <Progress stage={stage} />
          )}
        </div>
        <Privacy />
      </div>
      <PolicySheet policy={policy} />
    </main>
  );
}

function Intro() {
  return (
    <>
      <h1 className="text-7xl leading-none font-bold sm:text-9xl">
        Likh Ke Do
      </h1>
      <p className="mt-4 max-w-md text-2xl text-pretty">
        “Give it to me in writing.” Check what an insurance agent says against
        what the policy says.
      </p>
      <p className="mt-6 max-w-md text-xl">
        Try to fool us. Play the agent, sell this policy in under 30 seconds,
        and slip in a lie or two.
      </p>
    </>
  );
}

function Progress({
  stage,
}: Readonly<{ stage: Extract<Stage, { name: "listening" | "comparing" }> }>) {
  const isListening = stage.name === "listening";
  return (
    <div role="status" className="max-w-xl">
      <p className="text-2xl font-semibold">
        {isListening
          ? "Writing down what you said"
          : "Comparing it with the policy"}
      </p>
      {!isListening && (
        <p className="mt-4 text-2xl text-ballpoint">{stage.transcript}</p>
      )}
    </div>
  );
}

function Privacy() {
  return (
    <p className="mt-12 max-w-md">
      Your pitch is sent to Sarvam to be transcribed and checked. This site does
      not store it. The policy is made up, and this is not legal or financial
      advice.
    </p>
  );
}
