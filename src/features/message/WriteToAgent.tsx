import { useId, useState } from "react";
import type { LanguageCode } from "@/features/language/languages";
import { PAGE_TEXT } from "@/features/language/text";
import type { PageText } from "@/features/language/text/PageText";
import { Button, StampLink } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import type { OpenPromise } from "./types";
import { useAgentMessage } from "./useAgentMessage";

interface WriteToAgentProps {
  promises: OpenPromise[];
  language: LanguageCode;
}

export function WriteToAgent({
  promises,
  language,
}: Readonly<WriteToAgentProps>) {
  const { draft, write, edit } = useAgentMessage(promises);
  const isWriting = draft.name === "writing";
  const text = PAGE_TEXT[language];

  return (
    <section
      aria-labelledby="write-title"
      className="grid border-t-2 border-ink lg:grid-cols-2"
    >
      <div className="px-6 py-10 sm:px-12">
        <h2 id="write-title" className="text-4xl leading-tight font-bold">
          {text.writeTitle}
        </h2>
        <p className="mt-3 mb-6 max-w-md text-lg">{text.writeHelp}</p>
        <Button onClick={() => write(language)} disabled={isWriting}>
          {isWriting ? text.writing : text.write}
        </Button>
        <Problem
          name={draft.name === "empty" ? draft.problem : undefined}
          language={language}
        />
      </div>
      <div className="sheet px-6 py-10 sm:px-12">
        {draft.name === "ready" && draft.language === language ? (
          <Draft message={draft.text} text={text} onEdit={edit} />
        ) : (
          <p className="text-xl">{text.emptyDraft}</p>
        )}
      </div>
    </section>
  );
}

interface DraftProps {
  message: string;
  text: PageText;
  onEdit: (message: string) => void;
}

function Draft({ message, text, onEdit }: Readonly<DraftProps>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-lg">
        {text.editDraft}
      </label>
      <textarea
        id={id}
        rows={11}
        value={message}
        onChange={({ target }) => onEdit(target.value)}
        className="mt-2 mb-5 block w-full border-2 border-ink bg-paper p-4 text-xl text-ballpoint"
      />
      <div className="flex flex-wrap items-center gap-6">
        <StampLink href={`https://wa.me/?text=${encodeURIComponent(message)}`}>
          {text.openWhatsApp}
        </StampLink>
        <CopyButton message={message} text={text} />
      </div>
    </div>
  );
}

function CopyButton({
  message,
  text,
}: Readonly<Pick<DraftProps, "message" | "text">>) {
  const [label, setLabel] = useState<"copy" | "copied" | "copyBlocked">("copy");

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(message);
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
