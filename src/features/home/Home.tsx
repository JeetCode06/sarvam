"use client";

import { toWebTag } from "@/features/language/languages";
import { useReaderLanguage } from "@/features/language/useReaderLanguage";
import { joinWords } from "@/features/pitch/turns";
import { usePitchCheck } from "@/features/pitch/usePitchCheck";
import type { PolicyTerms } from "@/features/policy/terms";
import { useOwnPolicy } from "@/features/policy/useOwnPolicy";
import { ChooseMode } from "./ChooseMode";
import { DemoMode } from "./DemoMode";
import { useMode } from "./modes";
import { OwnMode } from "./OwnMode";
import { TopBar } from "./TopBar";

/** Holds both modes, so that switching between them loses nothing. */
export function Home({ demoTerms }: Readonly<{ demoTerms: PolicyTerms }>) {
  const mode = useMode();
  const reader = useReaderLanguage();
  const own = useOwnPolicy();
  const checks = { demo: usePitchCheck(), own: usePitchCheck() };

  // The visitor's own agent spoke a language they know. The demo's may not.
  const { stage } = checks.own;
  const language =
    mode === "own" && stage.name === "done"
      ? reader.languageAfter(joinWords(stage.turns))
      : reader.language;

  return (
    <div lang={toWebTag(language)}>
      <TopBar
        mode={mode}
        language={language}
        onChooseLanguage={reader.choose}
      />
      {!mode && <ChooseMode language={language} />}
      {mode === "demo" && (
        <DemoMode terms={demoTerms} check={checks.demo} language={language} />
      )}
      {mode === "own" && (
        <OwnMode own={own} check={checks.own} language={language} />
      )}
    </div>
  );
}
