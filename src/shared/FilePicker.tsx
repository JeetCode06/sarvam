import { useId, type ChangeEvent } from "react";
import { Icon, type IconName } from "./Icon";

interface FilePickerProps {
  label: string;
  icon: IconName;
  accept: string;
  multiple?: boolean;
  onPick: (files: File[]) => void;
}

/** The browser's own file button cannot be translated, so a label stands in. */
export function FilePicker(props: Readonly<FilePickerProps>) {
  const id = useId();

  function pick({ target }: ChangeEvent<HTMLInputElement>): void {
    const files = [...(target.files ?? [])];
    // Lets the visitor pick the same file again after a problem.
    target.value = "";
    if (files.length > 0) {
      props.onPick(files);
    }
  }

  return (
    <div>
      <input
        id={id}
        type="file"
        multiple={props.multiple}
        accept={props.accept}
        onChange={pick}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className="inline-flex cursor-pointer items-center gap-3 bg-stamp px-6 py-4 text-xl font-semibold text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-stamp hover:bg-ink"
      >
        <Icon name={props.icon} />
        {props.label}
      </label>
    </div>
  );
}
