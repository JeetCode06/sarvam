import { MAX_POLICY_BYTES, MAX_POLICY_PAGES } from "@/features/policy/limits";
import { BadRequestError } from "./BadRequestError";
import { countPdfPages } from "./countPdfPages";
import type { PolicyFile } from "./sarvam/readPolicy";

const TOO_LARGE = 413;
const PDF = "application/pdf";
const PHOTO_TYPES = new Set(["image/jpeg", "image/png"]);

/** Reads one PDF, or photos of the pages in order. Refuses before we pay. */
export async function readPolicyFiles(request: Request): Promise<PolicyFile[]> {
  const form = await request.formData().catch(() => null);
  const files = (form?.getAll("file") ?? []).filter(
    (entry) => entry instanceof File,
  );
  const isPdf = files.length === 1 && files[0]?.type === PDF;
  const arePhotos =
    files.length > 0 && files.every(({ type }) => PHOTO_TYPES.has(type));

  if (!isPdf && !arePhotos) {
    throw new BadRequestError("Send one PDF, or photos of the policy.");
  }
  if (files.reduce((total, { size }) => total + size, 0) > MAX_POLICY_BYTES) {
    throw new BadRequestError("The policy is too large.", TOO_LARGE);
  }

  const read = await Promise.all(files.map(readFile));
  checkPages(
    isPdf ? countPdfPages(read[0]?.data ?? new Uint8Array()) : read.length,
  );
  return read;
}

function checkPages(pages: number): void {
  if (pages === 0) {
    throw new BadRequestError("We cannot open this PDF.");
  }
  if (pages > MAX_POLICY_PAGES) {
    throw new BadRequestError("The policy has too many pages.", TOO_LARGE);
  }
}

/** Our own file names say which page a photo shows, and hide the visitor's. */
async function readFile(file: File, index: number): Promise<PolicyFile> {
  return {
    data: new Uint8Array(await file.arrayBuffer()),
    filename: `${index + 1}.${file.type.split("/")[1]}`,
    contentType: file.type,
  };
}
