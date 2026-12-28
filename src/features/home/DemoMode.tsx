import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { GivePitch } from "@/features/pitch/GivePitch";
import type { PitchCheck } from "@/features/pitch/usePitchCheck";
import { describePolicy } from "@/features/policy/describePolicy";
import { PolicySheet } from "@/features/policy/PolicySheet";
import { pagesOfPdf } from "@/features/policy/policySource";
import type { PolicyKind, PolicyTerms } from "@/features/policy/terms";
import { Button } from "@/shared/Button";
import { PageHeading } from "@/shared/PageHeading";
import { Problem } from "@/shared/Problem";
import { KindPicker } from "./KindPicker";
import { Workspace } from "./Workspace";

/** The voices are made with Bulbul. Nobody real is speaking. */
const FILES: Record<PolicyKind, { call: string; policy: string }> = {
  life: { call: "/demo-call.mp3", policy: "/suraksha-plus.pdf" },
  health: { call: "/demo-call-health.mp3", policy: "/nirog-chhaya.pdf" },
};

interface DemoModeProps {
  kind: PolicyKind;
  onChooseKind: (kind: PolicyKind) => void;
  terms: PolicyTerms;
  check: PitchCheck;
  language: LanguageCode;
}

/** A policy and a sales call that are ready to be checked. */
export function DemoMode(props: Readonly<DemoModeProps>) {
  const { kind, onChooseKind, terms, check, language } = props;
  const { call, policy } = FILES[kind];
  const { demo, start } = PAGE_TEXT[language];
  const { stage } = check;
  return (
    <Workspace check={check} findPage={pagesOfPdf(policy)} language={language}>
      <div className="grid lg:grid-cols-2">
        <div className="px-6 pt-8 pb-10 sm:px-12">
          <KindPicker kind={kind} onChoose={onChooseKind} language={language} />
          <PageHeading>{demo.title}</PageHeading>
          <p className="mt-4 max-w-md text-xl">{demo.help}</p>
          <audio
            controls
            preload="metadata"
            src={call}
            aria-label={demo.call}
            className="mt-6 w-full max-w-md"
          />
          <div className="mt-6">
            <Button onClick={() => check.checkCallAt(call, terms)}>
              {demo.check}
            </Button>
          </div>
          <div className="mt-12 max-w-md border-t border-ink/30 pt-8">
            <p className="mb-6 text-xl">{start.invite}</p>
            <GivePitch check={check} terms={terms} language={language} />
          </div>
          <Problem
            name={stage.name === "ready" ? stage.problem : undefined}
            language={language}
          />
        </div>
        <PolicySheet policy={describePolicy(terms)} language={language}>
          <a
            href={policy}
            target="_blank"
            className="mt-6 inline-block py-2 text-xl underline underline-offset-4 hover:decoration-2"
          >
            {demo.readPolicy}
          </a>
        </PolicySheet>
      </div>
    </Workspace>
  );
}
