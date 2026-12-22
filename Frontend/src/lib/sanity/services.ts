import { sanityClient } from './client';
import {
  servicesQuery,
  galleryCasesQuery,
  testimonialsQuery,
  siteSettingsQuery,
  scholarlyWorksQuery,
  academicHonorsQuery,
  postsQuery,
  postBySlugQuery,
  reelsQuery,
} from './queries';
import { treatments, caseStudies, testimonials, siteConfig } from '@/content';
import { fallbackScholarlyWorks, fallbackAcademicHonors } from '@/content/scholarlyContent';
import type {
  Service,
  GalleryCase,
  SanityTestimonial,
  SiteSettings,
  SanityScholarlyWork,
  SanityAcademicHonor,
  Post,
  PostWithBody,
  SanityReel,
} from './types';


export type SanityService = Service;
export type SanityGalleryCase = GalleryCase;


export interface FetchResult<T> {
  success: boolean;
  data: T;
  isFallback?: boolean;
}

/**
 * Fetches clinical services from Sanity CMS with resilience fallback to static content.
 */
export async function fetchSanityServices(
  client = sanityClient,
): Promise<FetchResult<SanityService[] | typeof treatments>> {
  try {
    const data = await client.fetch<SanityService[]>(servicesQuery);
    if (Array.isArray(data) && data.length > 0) {
      return {
        success: true,
        data,
        isFallback: false,
      };
    }
    return {
      success: true,
      data: treatments,
      isFallback: true,
    };
  } catch {
    return {
      success: true,
      data: treatments,
      isFallback: true,
    };
  }
}

/**
 * Fetches clinical smile transformation cases from Sanity CMS with fallback to static cases.
 */
export async function fetchSanityGalleryCases(
  client = sanityClient,
): Promise<FetchResult<SanityGalleryCase[] | typeof caseStudies>> {
  try {
    const data = await client.fetch<SanityGalleryCase[]>(galleryCasesQuery);
    if (Array.isArray(data) && data.length > 0) {
      return {
        success: true,
        data,
        isFallback: false,
      };
    }
    return {
      success: true,
      data: caseStudies,
      isFallback: true,
    };
  } catch {
    return {
      success: true,
      data: caseStudies,
      isFallback: true,
    };
  }
}

/**
 * Fetches patient reviews and testimonials from Sanity CMS with fallback to static testimonials.
 */
export async function fetchSanityTestimonials(
  client = sanityClient,
): Promise<FetchResult<SanityTestimonial[] | typeof testimonials>> {
  try {
    const data = await client.fetch<SanityTestimonial[]>(testimonialsQuery);
    if (Array.isArray(data) && data.length > 0) {
      return {
        success: true,
        data,
        isFallback: false,
      };
    }
    return {
      success: true,
      data: testimonials,
      isFallback: true,
    };
  } catch {
    return {
      success: true,
      data: testimonials,
      isFallback: true,
    };
  }
}

/**
 * Fetches singleton clinic site settings from Sanity CMS with fallback to siteConfig.
 */
export async function fetchSanitySiteSettings(
  client = sanityClient,
): Promise<FetchResult<SiteSettings | typeof siteConfig>> {
  try {
    const data = await client.fetch<SiteSettings>(siteSettingsQuery);
    if (data && typeof data === 'object' && Object.keys(data).length > 0) {
      return {
        success: true,
        data,
        isFallback: false,
      };
    }
    return {
      success: true,
      data: siteConfig,
      isFallback: true,
    };
  } catch {
    return {
      success: true,
      data: siteConfig,
      isFallback: true,
    };
  }
}

/**
 * Fetches scholarly research papers from Sanity CMS with resilience fallback to static seed data.
 */
export async function fetchSanityScholarlyWorks(
  client = sanityClient,
): Promise<FetchResult<SanityScholarlyWork[] | typeof fallbackScholarlyWorks>> {
  try {
    const data = await client.fetch<SanityScholarlyWork[]>(scholarlyWorksQuery);
    if (Array.isArray(data) && data.length > 0) {
      return {
        success: true,
        data,
        isFallback: false,
      };
    }
    return {
      success: true,
      data: fallbackScholarlyWorks,
      isFallback: true,
    };
  } catch {
    return {
      success: true,
      data: fallbackScholarlyWorks,
      isFallback: true,
    };
  }
}

/**
 * Fetches BDS academic honors and distinctions from Sanity CMS with fallback to static seed data.
 */
export async function fetchSanityAcademicHonors(
  client = sanityClient,
): Promise<FetchResult<SanityAcademicHonor[] | typeof fallbackAcademicHonors>> {
  try {
    const data = await client.fetch<SanityAcademicHonor[]>(academicHonorsQuery);
    if (Array.isArray(data) && data.length > 0) {
      return {
        success: true,
        data,
        isFallback: false,
      };
    }
    return {
      success: true,
      data: fallbackAcademicHonors,
      isFallback: true,
    };
  } catch {
    return {
      success: true,
      data: fallbackAcademicHonors,
      isFallback: true,
    };
  }
}

/**
 * Fetches published blog articles. There is no built-in fallback content, so callers
 * can tell "nothing published yet" (success, empty) from "could not load" (no success).
 */
export async function fetchSanityPosts(client = sanityClient): Promise<FetchResult<Post[]>> {
  try {
    const data = await client.fetch<Post[]>(postsQuery);
    return { success: true, data: data ?? [] };
  } catch {
    return { success: false, data: [] };
  }
}

/**
 * Fetches one published article by its web address. `data` is null when it does not exist.
 */
export async function fetchSanityPostBySlug(
  slug: string,
  client = sanityClient,
): Promise<FetchResult<PostWithBody | null>> {
  try {
    const data = await client.fetch<PostWithBody | null>(postBySlugQuery, { slug });
    return { success: true, data: data ?? null };
  } catch {
    return { success: false, data: null };
  }
}

/**
 * Fetches the reels chosen by the doctor. Empty means the built-in videos should stay.
 */
export async function fetchSanityReels(client = sanityClient): Promise<FetchResult<SanityReel[]>> {
  try {
    const data = await client.fetch<SanityReel[]>(reelsQuery);
    return { success: true, data: data ?? [] };
  } catch {
    return { success: false, data: [] };
  }
}
