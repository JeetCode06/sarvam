/** An error the visitor can act on. Red text stays on white to be readable. */
export function Problem({ message }: Readonly<{ message?: string }>) {
  return (
    <div role="alert">
      {message && (
        <p className="mt-5 max-w-md border-l-4 border-correction bg-paper px-4 py-3 text-lg text-correction">
          {message}
        </p>
      )}
    </div>
  );
}
