import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import { GivePitch } from "@/features/pitch/GivePitch";
import { UploadCall } from "@/features/pitch/UploadCall";
import type { PitchCheck } from "@/features/pitch/usePitchCheck";
import { describePolicy } from "@/features/policy/describePolicy";
import { PolicySheet } from "@/features/policy/PolicySheet";
import { UploadPolicy } from "@/features/policy/UploadPolicy";
import type { OwnPolicy } from "@/features/policy/useOwnPolicy";
import { PageHeading } from "@/shared/PageHeading";
import { Workspace } from "./Workspace";

interface OwnModeProps {
  own: OwnPolicy;
  check: PitchCheck;
  language: LanguageCode;
}

/** The visitor's own policy, and what their agent said about it. */
export function OwnMode({ own, check, language }: Readonly<OwnModeProps>) {
  const { terms } = own;
  const text = PAGE_TEXT[language];
  return (
    <Workspace
      check={check}
      language={language}
      isPolicyFirst
      policy={
        <PolicySheet
          policy={terms && describePolicy(terms)}
          note={text.upload.compare}
          language={language}
        >
          <UploadPolicy own={own} language={language} />
        </PolicySheet>
      }
    >
      <PageHeading>{text.own.title}</PageHeading>
      {terms ? (
        <>
          <UploadCall
            language={language}
            onPick={(recording) => check.checkCall(recording, terms)}
          />
          <div className="mt-10 max-w-md border-t border-ink/30 pt-8">
            <GivePitch check={check} terms={terms} language={language} />
          </div>
        </>
      ) : (
        <p className="mt-4 max-w-md text-xl">{text.own.policyFirst}</p>
      )}
    </Workspace>
  );
}
