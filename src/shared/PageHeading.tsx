import { useEffect, useRef } from "react";

/**
 * The link or button that opened this page is gone, so keyboard and screen
 * reader users are moved to its heading.
 */
export function PageHeading({ children }: Readonly<{ children: string }>) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  return (
    <h1
      ref={heading}
      tabIndex={-1}
      className="max-w-4xl text-5xl leading-tight font-bold outline-none sm:text-7xl sm:leading-none"
    >
      {children}
    </h1>
  );
}
