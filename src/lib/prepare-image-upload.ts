/** Cloudinary Free plan max image upload is 10MB; keep a safety margin. */
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_EDGE = 2000;
const MIME_OK = new Set(["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"]);

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image. Try a JPEG or PNG."));
    };
    image.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not compress image"));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}

/**
 * Resize/compress phone photos so they stay under Cloudinary's free-plan 10MB limit.
 * Returns the original file when it is already small enough and a supported type.
 */
export async function prepareImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/") && file.type !== "" && file.type !== "application/octet-stream") {
    throw new Error("Only image files can be uploaded");
  }

  const alreadyOk =
    file.size <= MAX_UPLOAD_BYTES && (MIME_OK.has(file.type) || !file.type);

  // Still decode unsupported/oversized types so HEIC/AVIF/huge JPEGs become JPEG.
  if (alreadyOk && MIME_OK.has(file.type) && file.size <= MAX_UPLOAD_BYTES / 2) {
    return file;
  }

  const image = await loadImage(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not process image in this browser");
  }
  context.drawImage(image, 0, 0, width, height);

  let quality = 0.88;
  let blob = await canvasToBlob(canvas, "image/jpeg", quality);

  while (blob.size > MAX_UPLOAD_BYTES && quality > 0.5) {
    quality -= 0.08;
    blob = await canvasToBlob(canvas, "image/jpeg", quality);
  }

  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new Error("Photo is still too large after compression. Try another image.");
  }

  const base = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([blob], `${base}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}
