import { useId, type ChangeEvent } from "react";

interface FilePickerProps {
  label: string;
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
    <div className="mt-5">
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
        className="inline-block cursor-pointer border-2 border-stamp px-6 py-3 text-xl font-semibold text-stamp peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-stamp hover:bg-stamp hover:text-paper"
      >
        {props.label}
      </label>
    </div>
  );
}
