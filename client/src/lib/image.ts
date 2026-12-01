export const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image-load"));
    img.src = src;
  });
}

export function sourceToJpeg(source: CanvasImageSource, w: number, h: number, max = 1280, quality = 0.85): string {
  const ratio = Math.min(1, max / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * ratio);
  c.height = Math.round(h * ratio);
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(source, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", quality);
}

export async function fileToJpeg(file: File, max = 1280): Promise<string> {
  if (!ACCEPTED.includes(file.type)) throw new Error("type");
  if (file.size > 15 * 1024 * 1024) throw new Error("size");
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    return sourceToJpeg(img, img.naturalWidth, img.naturalHeight, max);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadDataUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
