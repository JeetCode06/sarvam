import { ReturnPolicy } from "@/features/exit/ReturnPolicy";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { GivePitch } from "@/features/pitch/GivePitch";
import { TapWhatYouHeard } from "@/features/pitch/TapWhatYouHeard";
import { UploadCall } from "@/features/pitch/UploadCall";
import type { PitchCheck } from "@/features/pitch/usePitchCheck";
import { describePolicy } from "@/features/policy/describePolicy";
import { Glance } from "@/features/policy/Glance";
import { PolicySheet } from "@/features/policy/PolicySheet";
import type { PolicyTerms } from "@/features/policy/terms";
import { UploadPolicy } from "@/features/policy/UploadPolicy";
import type { OwnPolicy } from "@/features/policy/useOwnPolicy";
import { Button } from "@/shared/Button";
import { Fold } from "@/shared/Fold";
import { PageHeading } from "@/shared/PageHeading";
import { Problem } from "@/shared/Problem";
import { Workspace } from "./Workspace";

interface OwnModeProps {
  own: OwnPolicy;
  check: PitchCheck;
  language: LanguageCode;
}

/** The visitor's own policy: what it is first, then what they were told. */
export function OwnMode({ own, check, language }: Readonly<OwnModeProps>) {
  const { terms, findPage } = own;
  const text = PAGE_TEXT[language];
  if (!terms || !findPage) {
    return (
      <main className="px-6 pt-10 pb-16 sm:px-12">
        <PageHeading>{text.own.title}</PageHeading>
        <div className="mt-8">
          <UploadPolicy own={own} language={language} />
        </div>
      </main>
    );
  }

  function clear(): void {
    check.reset();
    own.clear();
  }

  const policy = describePolicy(terms);
  // On a phone, what the visitor can do comes before the list of facts.
  return (
    <Workspace check={check} findPage={findPage} language={language}>
      <div className="grid lg:grid-cols-2">
        <Glance terms={terms} language={language}>
          <Button look="link" onClick={clear}>
            {text.tryAnother}
          </Button>
        </Glance>
        <WhatTheySaid terms={terms} check={check} language={language} />
        <div className="lg:col-start-2 lg:row-start-1">
          <PolicySheet
            policy={policy}
            note={text.upload.compare}
            language={language}
          />
        </div>
      </div>
      <ReturnPolicy
        policy={policy}
        against={[]}
        received={check.received}
        onReceive={check.setReceived}
        language={language}
      />
    </Workspace>
  );
}

interface WhatTheySaidProps {
  terms: PolicyTerms;
  check: PitchCheck;
  language: LanguageCode;
}

/** The quickest way first. A recording is there for the few who have one. */
function WhatTheySaid({ terms, check, language }: Readonly<WhatTheySaidProps>) {
  const { told, call } = PAGE_TEXT[language];
  const { stage } = check;
  return (
    <section
      aria-labelledby="told-title"
      className="border-t-2 border-ink px-6 pt-10 pb-12 sm:px-12 lg:col-span-2"
    >
      <div className="gap-x-24 lg:grid lg:grid-cols-2">
        <div>
          <h2 id="told-title" className="text-4xl leading-tight font-bold">
            {told.title}
          </h2>
          <TapWhatYouHeard check={check} terms={terms} language={language} />
          <Problem
            name={stage.name === "ready" ? stage.problem : undefined}
            language={language}
          />
        </div>
        <div className="mt-6">
          <Fold title={told.ownWords}>
            <GivePitch check={check} terms={terms} language={language} />
          </Fold>
          <Fold title={call.title}>
            <UploadCall
              language={language}
              onPick={(recording) => check.checkCall(recording, terms)}
            />
          </Fold>
        </div>
      </div>
    </section>
  );
}
