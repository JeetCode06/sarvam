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
import { kindOf, type PolicyTerms } from "@/features/policy/terms";
import { UploadPolicy } from "@/features/policy/UploadPolicy";
import type { OwnPolicy } from "@/features/policy/useOwnPolicy";
import { PageHeading } from "@/shared/PageHeading";
import { Workspace } from "./Workspace";

interface OwnModeProps {
  own: OwnPolicy;
  check: PitchCheck;
  language: LanguageCode;
}

/** The visitor's own policy: what it is first, then what they were told. */
export function OwnMode({ own, check, language }: Readonly<OwnModeProps>) {
  const { terms } = own;
  const text = PAGE_TEXT[language];
  if (!terms) {
    return (
      <main className="px-6 pt-12 pb-16 sm:px-12">
        <PageHeading>{text.own.title}</PageHeading>
        <UploadPolicy own={own} language={language} />
      </main>
    );
  }

  const policy = describePolicy(terms);
  return (
    <Workspace
      check={check}
      language={language}
      intro={
        <>
          <Glance terms={terms} language={language} />
          <ReturnPolicy policy={policy} against={[]} language={language} />
        </>
      }
      policy={
        <PolicySheet
          policy={policy}
          note={text.upload.compare}
          language={language}
        >
          <UploadPolicy own={own} language={language} />
        </PolicySheet>
      }
    >
      <WhatTheySaid terms={terms} check={check} language={language} />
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
  const { told } = PAGE_TEXT[language];
  return (
    <>
      <TapWhatYouHeard
        kind={kindOf(terms)}
        language={language}
        onCheck={(pitch) => check.checkText(pitch, terms)}
      />
      <section className="mt-10 max-w-md border-t border-ink/30 pt-8">
        <h2 className="mb-5 text-2xl font-semibold">{told.ownWords}</h2>
        <GivePitch check={check} terms={terms} language={language} />
      </section>
      <div className="mt-8 max-w-md border-t border-ink/30 pt-4">
        <UploadCall
          language={language}
          onPick={(recording) => check.checkCall(recording, terms)}
        />
      </div>
    </>
  );
}
