import { toPng } from 'html-to-image';

/**
 * Mobile-safe 2x PNG capture helper.
 * Waits for custom web fonts (`document.fonts.ready`), ensures embedded avatars are
 * fully decoded, and runs a paint frame before capturing via html-to-image so iOS/Android
 * Safari and Chrome never drop custom fonts or images.
 */
export async function captureElementToPng(
  elementId: string,
  backgroundColor: string
): Promise<string | null> {
  const node = document.getElementById(elementId);
  if (!node) return null;

  // 1. Wait for custom Google Fonts to finish loading
  if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if browser blocks fonts API
    }
  }

  // 2. Ensure all embedded <img> avatars inside the card are decoded
  const images = Array.from(node.querySelectorAll('img'));
  await Promise.all(
    images.map(async (img) => {
      if (img.complete && img.naturalWidth > 0) {
        if (typeof img.decode === 'function') {
          await img.decode().catch(() => {});
        }
        return;
      }
      await new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        window.setTimeout(done, 1200);
      });
    })
  );

  // 3. Yield one animation frame so layout & fonts settle cleanly
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

  const options = {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor,
  };

  try {
    return await toPng(node, options);
  } catch {
    // Fallback retry without cacheBust for strict mobile WebView contexts
    return toPng(node, {
      pixelRatio: 2,
      backgroundColor,
    });
  }
}

/**
 * Converts any uploaded image File into a crisp, lightweight local base64 Data URL
 * (resized to <= 256px square) so mobile PNG exports never suffer from tainted canvases
 * or oversized camera memory spikes.
 */
export function convertImageFileToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Empty image data'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSize / Math.max(img.width || 1, img.height || 1));
          const width = Math.max(1, Math.round((img.width || maxSize) * scale));
          const height = Math.max(1, Math.round((img.height || maxSize) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}
