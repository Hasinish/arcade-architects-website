import { createClient, type SanityClient } from '@sanity/client';
import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';

const projectId = import.meta.env.VITE_SANITY_PROJECT_ID?.trim() || '';
const dataset = import.meta.env.VITE_SANITY_DATASET?.trim() || 'production';
const apiVersion = import.meta.env.VITE_SANITY_API_VERSION?.trim() || '2025-01-01';

export const isSanityConfigured = Boolean(projectId);

export const sanityClient: SanityClient | null = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
    })
  : null;

const builder = sanityClient ? createImageUrlBuilder(sanityClient) : null;

export function urlForImage(source: SanityImageSource, width = 1600): string {
  if (!builder || !source) return '';
  if (typeof source === 'object' && !('asset' in source && source.asset)) {
    return '';
  }
  try {
    return builder.image(source).width(width).auto('format').quality(85).url();
  } catch {
    return '';
  }
}
