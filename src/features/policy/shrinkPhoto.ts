/** Enough to read small print, and small enough for eight pages in one go. */
const MAX_SIDE = 1800;
const QUALITY = 0.75;

/** Phone photos are several megabytes each. This also drops the location. */
export async function shrinkPhoto(photo: File): Promise<Blob> {
  const image = await createImageBitmap(photo);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = new OffscreenCanvas(
    Math.round(image.width * scale),
    Math.round(image.height * scale),
  );
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.convertToBlob({ type: "image/jpeg", quality: QUALITY });
}
