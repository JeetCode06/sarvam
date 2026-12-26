import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { GivePitch } from "@/features/pitch/GivePitch";
import type { PitchCheck } from "@/features/pitch/usePitchCheck";
import { describePolicy } from "@/features/policy/describePolicy";
import { PolicySheet } from "@/features/policy/PolicySheet";
import type { PolicyTerms } from "@/features/policy/terms";
import { Button } from "@/shared/Button";
import { PageHeading } from "@/shared/PageHeading";
import { Workspace } from "./Workspace";

/** Voices made with Bulbul. Nobody real is speaking. */
const CALL = "/demo-call.mp3";
const POLICY = "/suraksha-plus.pdf";

interface DemoModeProps {
  terms: PolicyTerms;
  check: PitchCheck;
  language: LanguageCode;
}

/** A policy and a sales call that are ready to be checked. */
export function DemoMode({ terms, check, language }: Readonly<DemoModeProps>) {
  const { demo, start } = PAGE_TEXT[language];
  return (
    <Workspace
      check={check}
      language={language}
      policy={
        <PolicySheet policy={describePolicy(terms)} language={language}>
          <a
            href={POLICY}
            target="_blank"
            className="mt-6 inline-block py-2 text-xl underline underline-offset-4 hover:decoration-2"
          >
            {demo.readPolicy}
          </a>
        </PolicySheet>
      }
    >
      <PageHeading>{demo.title}</PageHeading>
      <p className="mt-4 max-w-md text-xl">{demo.help}</p>
      <audio
        controls
        preload="metadata"
        src={CALL}
        aria-label={demo.call}
        className="mt-6 w-full max-w-md"
      />
      <div className="mt-6">
        <Button onClick={() => check.checkCallAt(CALL, terms)}>
          {demo.check}
        </Button>
      </div>
      <div className="mt-12 max-w-md border-t border-ink/30 pt-8">
        <p className="mb-6 text-xl">{start.invite}</p>
        <GivePitch check={check} terms={terms} language={language} />
      </div>
    </Workspace>
  );
}
