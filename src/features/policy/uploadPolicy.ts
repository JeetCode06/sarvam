import { post, VisitorError } from "@/shared/post";
import { MAX_POLICY_BYTES, MAX_POLICY_PAGES } from "./limits";
import { shrinkPhoto } from "./shrinkPhoto";
import type { PolicyTerms } from "./terms";

/** Sends one PDF, or photos of the pages, and returns what the policy says. */
export async function uploadPolicy(files: File[]): Promise<PolicyTerms> {
  if (files.length > MAX_POLICY_PAGES) {
    throw new VisitorError("policyTooLong");
  }
  const pages = await Promise.all(files.map(prepare));
  if (pages.reduce((total, { size }) => total + size, 0) > MAX_POLICY_BYTES) {
    throw new VisitorError("policyTooLong");
  }

  const body = new FormData();
  pages.forEach((page) => body.append("file", page));
  const { terms } = await post<{ terms: PolicyTerms }>(
    "/api/policy",
    body,
    "policyUnreadable",
  );
  return terms;
}

async function prepare(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) {
    return file;
  }
  return shrinkPhoto(file).catch(() => {
    throw new VisitorError("policyUnreadable");
  });
}
