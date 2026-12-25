import { useId, useState } from "react";
import { LanguagePicker } from "@/features/voice/LanguagePicker";
import type { LanguageCode } from "@/features/voice/languages";
import { Button, StampLink } from "@/shared/Button";
import { Problem } from "@/shared/Problem";
import type { OpenPromise } from "./types";
import { useAgentMessage } from "./useAgentMessage";

interface WriteToAgentProps {
  promises: OpenPromise[];
  language: LanguageCode;
  onChooseLanguage: (language: LanguageCode) => void;
}

export function WriteToAgent(props: Readonly<WriteToAgentProps>) {
  const { promises, language, onChooseLanguage } = props;
  const { draft, write, edit } = useAgentMessage(promises);
  const isWriting = draft.name === "writing";

  return (
    <section
      aria-labelledby="write-title"
      className="grid border-t-2 border-ink lg:grid-cols-2"
    >
      <div className="px-6 py-10 sm:px-12">
        <h2 id="write-title" className="text-4xl leading-tight font-bold">
          Now ask for it in writing
        </h2>
        <p className="mt-3 max-w-md text-lg">
          Get a polite message that asks the agent to confirm what the policy
          does not back. You send it yourself.
        </p>
        <div className="mt-6 flex flex-wrap items-end gap-4">
          <LanguagePicker
            label="Write it in"
            language={language}
            onChoose={onChooseLanguage}
          />
          <Button onClick={() => write(language)} disabled={isWriting}>
            {isWriting ? "Writing" : "Write the message"}
          </Button>
        </div>
        <Problem message={draft.name === "empty" ? draft.problem : undefined} />
      </div>
      <div className="sheet px-6 py-10 sm:px-12">
        {draft.name === "ready" && draft.language === language ? (
          <Draft text={draft.text} lang={language} onEdit={edit} />
        ) : (
          <p className="text-xl">Your message will appear here.</p>
        )}
      </div>
    </section>
  );
}

interface DraftProps {
  text: string;
  lang: string;
  onEdit: (text: string) => void;
}

function Draft({ text, lang, onEdit }: Readonly<DraftProps>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-lg">
        Read it, and change anything you like
      </label>
      <textarea
        id={id}
        lang={lang}
        rows={11}
        value={text}
        onChange={({ target }) => onEdit(target.value)}
        className="mt-2 mb-5 block w-full border-2 border-ink bg-paper p-4 text-xl text-ballpoint"
      />
      <div className="flex flex-wrap items-center gap-6">
        <StampLink href={`https://wa.me/?text=${encodeURIComponent(text)}`}>
          Open in WhatsApp
        </StampLink>
        <CopyButton text={text} />
      </div>
    </div>
  );
}

function CopyButton({ text }: Readonly<{ text: string }>) {
  const [label, setLabel] = useState("Copy it instead");

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      setLabel("Copying is blocked. Select the text instead.");
    }
  }

  return (
    <Button look="link" onClick={copy}>
      <span aria-live="polite">{label}</span>
    </Button>
  );
}
