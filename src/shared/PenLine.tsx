/** A pen line that keeps moving while the visitor waits. */
export function PenLine() {
  return (
    <div
      aria-hidden="true"
      className="mt-5 h-1 max-w-md overflow-hidden bg-ink/15"
    >
      <div className="writing h-full bg-ballpoint" />
    </div>
  );
}
