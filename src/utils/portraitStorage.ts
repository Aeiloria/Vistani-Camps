import type { NpcCharacter } from '../types/vistani';

export type TokenRingStyle = 'garnet' | 'brass' | 'silver' | 'slate' | 'bronze' | 'plum';

export type PortraitGenStyle =
  | 'candlelit-oil'
  | 'tarokka-plate'
  | 'moonlit-cameo'
  | 'woodcut-folio';

export interface CustomNpcVisual {
  npcId: string;
  imageDataUrl?: string;
  source: 'upload' | 'generated' | 'default';
  styleLabel?: string;
  genStyle?: PortraitGenStyle;
  ringStyle?: TokenRingStyle;
  showNameBanner?: boolean;
  trackerTag?: string;
  seed?: number;
  updatedAt: number;
}

export const PORTRAIT_GEN_STYLES: Array<{
  id: PortraitGenStyle;
  label: string;
  description: string;
}> = [
  {
    id: 'candlelit-oil',
    label: 'Candlelit Oil',
    description: 'Warm amber & garnet brushstroke finish with glowing lantern dust',
  },
  {
    id: 'tarokka-plate',
    label: 'Tarokka Plate',
    description: 'Gold-leaf fortune card framing with astral compass geometry',
  },
  {
    id: 'moonlit-cameo',
    label: 'Moonlit Cameo',
    description: 'Cool silver Barovian mist wash with lunar rim lighting',
  },
  {
    id: 'woodcut-folio',
    label: 'Woodcut Folio',
    description: 'Archival parchment etching with hand-tinted slate inkwork',
  },
];

const DB_NAME = 'vistani_npc_portraits_db_v1';
const STORE_NAME = 'npc_visuals';
const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function isSafePortraitSrc(url: string | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('/src/assets/')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url)) {
    return true;
  }
  return false;
}

function openPortraitDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const request = window.indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'npcId' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadAllCustomNpcVisuals(): Promise<Record<string, CustomNpcVisual>> {
  const db = await openPortraitDb();
  if (!db) return {};
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const result: Record<string, CustomNpcVisual> = {};
        const items = (req.result ?? []) as CustomNpcVisual[];
        for (const item of items) {
          if (item && typeof item.npcId === 'string') {
            if (item.imageDataUrl && !isSafePortraitSrc(item.imageDataUrl)) {
              continue;
            }
            result[item.npcId] = item;
          }
        }
        resolve(result);
      };
      req.onerror = () => resolve({});
    } catch {
      resolve({});
    }
  });
}

export async function saveCustomNpcVisual(visual: CustomNpcVisual): Promise<void> {
  const db = await openPortraitDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(visual);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function deleteCustomNpcVisual(npcId: string): Promise<void> {
  const db = await openPortraitDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(npcId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/** Validate, center-crop (portrait-biased), and compress an uploaded portrait file to a 512x512 data URL */
export async function processUploadedPortraitFile(file: File): Promise<string> {
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(file.type)) {
    throw new Error('Please upload a PNG, JPG, WebP, or GIF image.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image must be 10 MB or smaller.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
    el.src = rawDataUrl;
  });

  const targetSize = 512;
  const canvas = document.createElement('canvas');
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas rendering is unavailable in this browser.');
  }

  // Soft parchment backing for transparent PNG uploads (zero black)
  ctx.fillStyle = '#ECEAE3';
  ctx.fillRect(0, 0, targetSize, targetSize);

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const side = Math.min(srcW, srcH);
  const sx = (srcW - side) / 2;
  // Bias vertical crop slightly toward the upper third so character faces stay centered
  const sy = Math.max(0, (srcH - side) * 0.22);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);

  const webp = canvas.toDataURL('image/webp', 0.9);
  if (webp.startsWith('data:image/webp')) {
    return webp;
  }
  return canvas.toDataURL('image/jpeg', 0.9);
}

/** Deterministic PRNG (Mulberry32) so each generated token seed is reproducible & richly varied */
function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Generates a unique 512x512 stylized gothic portrait token locally on HTML5 Canvas
 * tailored to the NPC's archival artwork/portrait, chosen art finish, and random seed.
 * Uses strictly zero-black archival tones (deepest ink #2B2F3B).
 */
export async function generateUniqueNpcPortraitDataUrl(
  npc: NpcCharacter,
  style: PortraitGenStyle,
  seed: number,
  buildSvgFallback: (npc: NpcCharacter, variantSeed: number) => string,
): Promise<string> {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas rendering is unavailable.');
  }

  const rand = createSeededRandom(seed);

  // Load base portrait: prefer bespoke SVG variant when regenerating for variety,
  // or blend with the flagship oil portrait if present so every NPC gets a unique look
  let baseImg: HTMLImageElement;
  const useOilBase = Boolean(npc.portraitImage) && seed % 2 === 0;
  if (useOilBase && npc.portraitImage) {
    try {
      baseImg = await loadImageElement(npc.portraitImage);
    } catch {
      const svgMarkup = buildSvgFallback(npc, seed);
      const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      try {
        baseImg = await loadImageElement(url);
      } finally {
        URL.revokeObjectURL(url);
      }
    }
  } else {
    const svgMarkup = buildSvgFallback(npc, seed);
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      baseImg = await loadImageElement(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // 1. Style-specific atmospheric backdrop wash (zero pitch-black)
  const bgGrad = ctx.createLinearGradient(0, 0, size * (0.2 + rand() * 0.6), size);
  if (style === 'candlelit-oil') {
    bgGrad.addColorStop(0, '#463842');
    bgGrad.addColorStop(0.55, '#6C4742');
    bgGrad.addColorStop(1, '#9A6C4B');
  } else if (style === 'tarokka-plate') {
    bgGrad.addColorStop(0, '#4A3F52');
    bgGrad.addColorStop(0.5, '#6E4B56');
    bgGrad.addColorStop(1, '#B38D5A');
  } else if (style === 'moonlit-cameo') {
    bgGrad.addColorStop(0, '#364459');
    bgGrad.addColorStop(0.55, '#596E85');
    bgGrad.addColorStop(1, '#9CB0C4');
  } else {
    bgGrad.addColorStop(0, '#E8E3D5');
    bgGrad.addColorStop(0.5, '#DCD5C3');
    bgGrad.addColorStop(1, '#C9BFA9');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // 2. Draw character portrait base with subtle framing variation
  const cropScale = (useOilBase && npc.portraitCropScale ? npc.portraitCropScale : 1) * (1.02 + rand() * 0.05);
  const drawW = size * cropScale;
  const shiftX = (drawW - size) / 2 + (rand() - 0.5) * 10;
  const shiftY = (drawW - size) * 0.36;

  ctx.save();
  if (style === 'woodcut-folio') {
    ctx.filter = 'sepia(0.45) contrast(1.12) saturate(0.62) brightness(1.06)';
  } else if (style === 'moonlit-cameo') {
    ctx.filter = 'saturate(0.76) contrast(1.06) brightness(1.02)';
  } else if (style === 'tarokka-plate') {
    ctx.filter = 'sepia(0.2) contrast(1.08) saturate(1.08)';
  } else {
    ctx.filter = 'contrast(1.06) saturate(1.12)';
  }
  ctx.drawImage(baseImg, -shiftX, -shiftY, drawW, drawW);
  ctx.restore();

  // 3. Directional atmospheric glaze & rim-light pass (seeded angle)
  const lightX = size * (0.22 + rand() * 0.56);
  const lightY = size * (0.16 + rand() * 0.28);
  const rimGrad = ctx.createRadialGradient(lightX, lightY, 24, size / 2, size / 2, size * 0.68);
  if (style === 'candlelit-oil') {
    rimGrad.addColorStop(0, 'rgba(246, 206, 138, 0.30)');
    rimGrad.addColorStop(0.55, 'rgba(138, 62, 68, 0.14)');
    rimGrad.addColorStop(1, 'rgba(54, 42, 52, 0.42)');
  } else if (style === 'tarokka-plate') {
    rimGrad.addColorStop(0, 'rgba(244, 222, 166, 0.28)');
    rimGrad.addColorStop(0.6, 'rgba(110, 43, 58, 0.16)');
    rimGrad.addColorStop(1, 'rgba(52, 47, 68, 0.44)');
  } else if (style === 'moonlit-cameo') {
    rimGrad.addColorStop(0, 'rgba(222, 238, 252, 0.34)');
    rimGrad.addColorStop(0.55, 'rgba(84, 114, 146, 0.22)');
    rimGrad.addColorStop(1, 'rgba(43, 56, 76, 0.46)');
  } else {
    rimGrad.addColorStop(0, 'rgba(250, 246, 236, 0.28)');
    rimGrad.addColorStop(0.6, 'rgba(182, 166, 140, 0.12)');
    rimGrad.addColorStop(1, 'rgba(72, 66, 58, 0.34)');
  }
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, size, size);

  // 4. Painterly texture & style-specific botanical / Tarokka / mist details
  if (style === 'candlelit-oil') {
    // Soft oil-canvas brush arcs & drifting campfire embers
    ctx.save();
    for (let i = 0; i < 42; i += 1) {
      const bx = rand() * size;
      const by = rand() * size;
      const len = 18 + rand() * 44;
      const angle = (rand() - 0.5) * 1.1;
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(245, 212, 152, 0.10)' : 'rgba(110, 43, 58, 0.08)';
      ctx.lineWidth = 2 + rand() * 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(angle) * len, by + Math.sin(angle) * len);
      ctx.stroke();
    }
    // Warm lantern dust motes near perimeter
    for (let i = 0; i < 22; i += 1) {
      const angle = rand() * Math.PI * 2;
      const dist = 128 + rand() * 115;
      const mx = size / 2 + Math.cos(angle) * dist;
      const my = size / 2 + Math.sin(angle) * dist;
      const r = 1.4 + rand() * 3.2;
      ctx.fillStyle = `rgba(252, 224, 158, ${(0.28 + rand() * 0.48).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (style === 'tarokka-plate') {
    // Engraved gold-leaf astral halo, compass rays, and corner stars
    ctx.save();
    const cx = size / 2;
    const cy = size * 0.45;
    ctx.strokeStyle = 'rgba(235, 206, 140, 0.58)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 184, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([4, 7]);
    ctx.strokeStyle = 'rgba(246, 230, 188, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 198, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Starburst compass needles at cardinal diagonals
    const starAngles = [0.25, 0.75, 1.25, 1.75].map((f) => f * Math.PI + (rand() - 0.5) * 0.06);
    for (const a of starAngles) {
      const sx = cx + Math.cos(a) * 198;
      const sy = cy + Math.sin(a) * 198;
      ctx.fillStyle = 'rgba(246, 226, 174, 0.85)';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 9);
      ctx.lineTo(sx + 3, sy - 3);
      ctx.lineTo(sx + 9, sy);
      ctx.lineTo(sx + 3, sy + 3);
      ctx.lineTo(sx, sy + 9);
      ctx.lineTo(sx - 3, sy + 3);
      ctx.lineTo(sx - 9, sy);
      ctx.lineTo(sx - 3, sy - 3);
      ctx.closePath();
      ctx.fill();
    }

    // Inner parchment filigree border
    ctx.strokeStyle = 'rgba(232, 206, 148, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(18, 18, size - 36, size - 36);
    ctx.restore();
  } else if (style === 'moonlit-cameo') {
    // Luminous crescent moon & silver mist bands across the lower portrait
    ctx.save();
    const moonX = rand() > 0.5 ? 92 + rand() * 34 : 386 + rand() * 34;
    const moonY = 82 + rand() * 34;
    ctx.fillStyle = 'rgba(236, 245, 252, 0.55)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(62, 80, 104, 0.78)';
    ctx.beginPath();
    ctx.arc(moonX + 9, moonY - 4, 20, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 4; i += 1) {
      const yBase = 345 + i * 38 + rand() * 14;
      const fogGrad = ctx.createLinearGradient(0, yBase - 24, 0, yBase + 36);
      fogGrad.addColorStop(0, 'rgba(232, 240, 248, 0)');
      fogGrad.addColorStop(0.5, `rgba(232, 240, 248, ${(0.14 + rand() * 0.1).toFixed(2)})`);
      fogGrad.addColorStop(1, 'rgba(232, 240, 248, 0)');
      ctx.fillStyle = fogGrad;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      ctx.bezierCurveTo(
        size * 0.3,
        yBase - 26 + rand() * 18,
        size * 0.7,
        yBase + 26 - rand() * 18,
        size,
        yBase - 8,
      );
      ctx.lineTo(size, yBase + 46);
      ctx.lineTo(0, yBase + 46);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else {
    // Woodcut Folio: archival crosshatch lines & engraved double border
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 59, 69, 0.12)';
    ctx.lineWidth = 1;
    const spacing = 9;
    for (let i = -size; i < size * 2; i += spacing) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size * 0.35, size);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(110, 43, 58, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, size - 28, size - 28);
    ctx.strokeStyle = 'rgba(65, 69, 82, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(22, 22, size - 44, size - 44);
    ctx.restore();
  }

  // 5. Soft archival vignette (deep slate/garnet, strictly zero black)
  const vig = ctx.createRadialGradient(size / 2, size / 2, size * 0.34, size / 2, size / 2, size * 0.68);
  vig.addColorStop(0, 'rgba(52, 56, 68, 0)');
  vig.addColorStop(1, 'rgba(48, 52, 64, 0.32)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const webp = canvas.toDataURL('image/webp', 0.9);
  if (webp.startsWith('data:image/webp')) {
    return webp;
  }
  return canvas.toDataURL('image/jpeg', 0.9);
}
