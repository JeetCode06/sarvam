import { createContext } from "react";

/** The address of one page of the policy, or nothing if we cannot open it. */
export type FindPage = (page: number) => string | undefined;

/** Lets every policy line open the page it was read from. */
export const PolicySource = createContext<FindPage>(() => undefined);

/** Browsers open a PDF at the page named after the #. */
export const pagesOfPdf =
  (address: string): FindPage =>
  (page) =>
    `${address}#page=${page}`;

/** Every photo shows one page, in the order the visitor picked them. */
const pagesOfPhotos =
  (addresses: string[]): FindPage =>
  (page) =>
    addresses[page - 1];

/** The visitor's own files, opened from their device and not from a server. */
export function pagesOfFiles(files: File[]): FindPage {
  const addresses = files.map((file) => URL.createObjectURL(file));
  const [first] = addresses;
  return first && files[0]?.type === "application/pdf"
    ? pagesOfPdf(first)
    : pagesOfPhotos(addresses);
}
