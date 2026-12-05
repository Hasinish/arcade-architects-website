import { useEffect, useState } from 'react';
import type { SanityImageSource } from '@sanity/image-url';
import type { Project } from '../types';
import { projects as staticProjects } from '../data/projects';
import { isSanityConfigured, sanityClient, urlForImage } from '../lib/sanity';

interface SanityProjectDoc {
  id: string;
  title: string;
  subtitle?: string;
  category?: 'exterior' | 'interior' | 'exhibition';
  location?: string;
  year?: string;
  coverImage?: SanityImageSource;
  gallery?: SanityImageSource[];
  description?: string;
  scope?: string[];
  specs?: {
    area?: string;
    timeline?: string;
    type?: string;
    status?: string;
  };
}

const PROJECTS_QUERY = `*[_type == "project"] | order(orderRank asc, _createdAt asc) {
  "id": slug.current,
  title,
  subtitle,
  category,
  location,
  year,
  coverImage,
  gallery,
  description,
  scope,
  specs
}`;

let cachedProjects: Project[] | null = null;
let inflightPromise: Promise<Project[]> | null = null;

function mapSanityProject(doc: SanityProjectDoc): Project {
  const coverUrl = doc.coverImage ? urlForImage(doc.coverImage, 1400) : '';
  const galleryUrls = Array.isArray(doc.gallery)
    ? doc.gallery.map((img) => urlForImage(img, 1800)).filter(Boolean)
    : [];

  return {
    id: doc.id,
    title: doc.title,
    subtitle: doc.subtitle || '',
    category: doc.category || 'exterior',
    location: doc.location || '',
    year: doc.year || '',
    coverImage: coverUrl || galleryUrls[0] || '',
    gallery: galleryUrls.length > 0 ? galleryUrls : coverUrl ? [coverUrl] : [],
    description: doc.description || '',
    scope: Array.isArray(doc.scope) ? doc.scope : [],
    specs: {
      area: doc.specs?.area,
      timeline: doc.specs?.timeline,
      type: doc.specs?.type,
      status: doc.specs?.status || 'Completed',
    },
  };
}

async function loadProjects(): Promise<Project[]> {
  if (cachedProjects) return cachedProjects;
  if (!isSanityConfigured || !sanityClient) {
    cachedProjects = staticProjects;
    return staticProjects;
  }

  if (!inflightPromise) {
    inflightPromise = sanityClient
      .fetch<SanityProjectDoc[]>(PROJECTS_QUERY)
      .then((docs) => {
        const valid = (docs || [])
          .filter((doc) => doc?.id && doc?.title)
          .map(mapSanityProject);
        cachedProjects = valid.length > 0 ? valid : staticProjects;
        return cachedProjects;
      })
      .catch((err) => {
        console.warn('[Sanity] Falling back to static projects:', err);
        return staticProjects;
      })
      .finally(() => {
        inflightPromise = null;
      });
  }

  return inflightPromise;
}

export function useProjects(): { projects: Project[]; isLoading: boolean } {
  const [projects, setProjects] = useState<Project[]>(() => cachedProjects ?? staticProjects);
  const [isLoading, setIsLoading] = useState<boolean>(() => isSanityConfigured && !cachedProjects);

  useEffect(() => {
    if (!isSanityConfigured || cachedProjects) {
      return;
    }

    let cancelled = false;
    loadProjects().then((data) => {
      if (!cancelled) {
        setProjects(data);
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return { projects, isLoading };
}
