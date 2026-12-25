import { inflateSync } from "node:zlib";

const PAGE = /\/Type\s*\/Page(?![a-zA-Z])/g;
const PACKED_OBJECTS =
  /\/Type\s*\/ObjStm[^]*?stream\r?\n([^]*?)\r?\nendstream/g;

/**
 * Counts the pages of a PDF, so that a long one is refused before it costs
 * anything. Newer PDFs pack their page list into compressed blocks. Returns 0
 * for a file it cannot read, such as one locked with a password.
 */
export function countPdfPages(file: Uint8Array): number {
  const text = Buffer.from(file).toString("latin1");
  const packed = [...text.matchAll(PACKED_OBJECTS)].map(([, block = ""]) =>
    unpack(block),
  );
  return [text, ...packed].reduce(
    (total, part) => total + (part.match(PAGE)?.length ?? 0),
    0,
  );
}

function unpack(block: string): string {
  try {
    return inflateSync(Buffer.from(block, "latin1")).toString("latin1");
  } catch {
    return "";
  }
}
