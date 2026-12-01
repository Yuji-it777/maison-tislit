import type { Product } from '../types';
import { productPhotos, cleanMediaList } from './productPhotos';
import { slugify } from './slug';

/** Video URLs stored on the product; a scalar/wrong-type value yields no videos. */
export function productVideos(product: Pick<Product, 'videos'>): string[] {
  if (!Array.isArray(product.videos)) return [];
  return cleanMediaList(product.videos);
}

export interface ProductMediaItem {
  type: 'photo' | 'video';
  src: string;
}

/**
 * One-based position of every item within its own kind: photos count 1..n,
 * videos count 1..m independently, so a single clip is always "Video 1"
 * regardless of how many photos precede it.
 */
export function mediaKindIndexes(media: ProductMediaItem[]): number[] {
  const counters: Record<ProductMediaItem['type'], number> = { photo: 0, video: 0 };
  return media.map(item => (counters[item.type] += 1));
}

/**
 * Everything shown in the product viewer, in order: photos first (cover, then
 * gallery), then videos. One list keeps the detail page and the quick-view
 * modal in sync.
 */
export function productMedia(product: Pick<Product, 'image' | 'gallery' | 'videos'>): ProductMediaItem[] {
  return [
    ...productPhotos(product).map(src => ({ type: 'photo' as const, src })),
    ...productVideos(product).map(src => ({ type: 'video' as const, src })),
  ];
}

const MODIFIER_TOKENS = new Set(['royal', 'royale', 'clair', 'claire', 'fonce', 'foncee', 'poudre', 'poudree', 'pastel', 'vif', 'vive']);

function filenameStem(src: string): string {
  const clean = src.split(/[?#]/)[0];
  const file = clean.split('/').pop() || '';
  return file.replace(/\.[^.]+$/, '').toLowerCase();
}

function hasSlugToken(stem: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|-)${escaped}($|-|\\d)`).test(stem);
}

/**
 * Finds the first photo in `media` whose filename matches `color`
 * (e.g. "Vert Sauge" -> "...-vert-sauge-1.jpg", "Noir Anthracite" -> "...-noir-1.jpg").
 * Returns -1 when no photo matches so callers leave the active frame unchanged.
 */
export function findMediaIndexForColor(media: ProductMediaItem[], color: string): number {
  const colorSlug = slugify(color);
  if (!colorSlug) return -1;

  const exactIdx = media.findIndex(
    item => item.type === 'photo' && hasSlugToken(filenameStem(item.src), colorSlug)
  );
  if (exactIdx !== -1) return exactIdx;

  const tokens = colorSlug.split('-').filter(t => t.length >= 3 && !MODIFIER_TOKENS.has(t));
  for (const token of tokens) {
    const tokenIdx = media.findIndex(
      item => item.type === 'photo' && hasSlugToken(filenameStem(item.src), token)
    );
    if (tokenIdx !== -1) return tokenIdx;
  }

  return -1;
}
