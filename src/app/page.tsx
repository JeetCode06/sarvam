export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:py-20">
      <h1 className="text-7xl leading-none font-bold sm:text-9xl">
        Likh Ke Do
      </h1>
      <p className="mt-4 max-w-md text-xl">
        See what the insurance agent said next to what the policy says.
      </p>

      <section
        aria-label="Example"
        className="mt-14 grid border-t-2 border-ink sm:grid-cols-2"
      >
        <div className="py-6 text-ballpoint sm:pr-10">
          <h2>He said</h2>
          <p className="mt-2 text-3xl">“You only pay once.”</p>
        </div>
        <div className="bg-paper p-6 sm:px-10">
          <h2>The paper says</h2>
          <p className="mt-2 text-3xl">
            Premiums must be paid every year for 10 years.
          </p>
          <p className="mt-4">Page 2, from a made-up policy</p>
        </div>
      </section>
    </main>
  );
}
