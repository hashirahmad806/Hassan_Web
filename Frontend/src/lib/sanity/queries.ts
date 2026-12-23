import { pageNames } from '@/content/pageContent'

/**
 * Production GROQ Queries for Dr. Hassan BDS Clinic Website
 */

/**
 * Fetch the Singleton Clinic Settings document
 */
export const siteSettingsQuery = `
  *[_type == "siteSettings"][0] {
    _id,
    _type,
    clinicName,
    emergencyPhone,
    whatsappNumber,
    email,
    notificationEmail,
    instagramUrl,
    facebookUrl,
    linkedinUrl,
    youtubeUrl,
    address,
    googleMapsUrl,
    workingHours,
    heroHeadline,
    heroSubheadline,
    heroBannerImage {
      asset->,
      crop,
      hotspot,
      alt
    },
    doctorName,
    doctorQualifications,
    doctorBio,
    doctorPortrait {
      asset->,
      crop,
      hotspot,
      alt
    }
  }
`

/**
 * Fetch all patient testimonials and reviews ordered by priority
 */
export const testimonialsQuery = `
  *[_type == "testimonial"] | order(order asc, _createdAt desc) {
    _id,
    _type,
    patientName,
    quote,
    rating,
    procedure,
    caseStudyRef,
    verifiedPatient,
    isFeatured,
    order,
    avatar {
      asset->,
      crop,
      hotspot,
      alt
    }
  }
`

/**
 * Fetch all clinical services ordered by display priority
 */
export const servicesQuery = `
  *[_type == "service"] | order(order asc, _createdAt asc) {
    _id,
    _type,
    title,
    slug,
    category,
    shortSummary,
    coverImage {
      asset->,
      crop,
      hotspot,
      alt
    },
    pricingNote,
    keyHighlights,
    order
  }
`

/**
 * Fetch a single clinical service by its URL slug
 */
export const serviceBySlugQuery = `
  *[_type == "service" && slug.current == $slug][0] {
    _id,
    _type,
    title,
    slug,
    category,
    shortSummary,
    coverImage {
      asset->,
      crop,
      hotspot,
      alt
    },
    pricingNote,
    keyHighlights,
    body,
    order
  }
`

/**
 * Fetch all smile transformation case studies (Before & After)
 */
export const galleryCasesQuery = `
  *[_type == "galleryCase"] | order(_createdAt desc) {
    _id,
    _type,
    caseTitle,
    procedureCategory,
    beforeImage {
      asset->,
      crop,
      hotspot,
      alt
    },
    afterImage {
      asset->,
      crop,
      hotspot,
      alt
    },
    duration,
    notes,
    isFeatured,
    relatedService-> {
      _id,
      title,
      slug
    }
  }
`

/**
 * Fetch featured smile transformations for the homepage gallery
 */
export const featuredGalleryCasesQuery = `
  *[_type == "galleryCase" && isFeatured == true] | order(_createdAt desc)[0...6] {
    _id,
    _type,
    caseTitle,
    procedureCategory,
    beforeImage {
      asset->,
      crop,
      hotspot,
      alt
    },
    afterImage {
      asset->,
      crop,
      hotspot,
      alt
    },
    duration,
    notes,
    relatedService-> {
      _id,
      title,
      slug
    }
  }
`

const postCardFields = `
  _id,
  _type,
  title,
  slug,
  publishedAt,
  category,
  excerpt,
  coverImage { asset, crop, hotspot, alt },
  "author": author-> { name, credentials },
  "readTimeMinutes": round(length(pt::text(body)) / 5 / 200) + 1
`

/** Published articles, newest first. Articles dated in the future stay hidden until then. */
export const postsQuery = `
  *[_type == "post" && defined(slug.current) && publishedAt <= now()] | order(publishedAt desc) {
    ${postCardFields}
  }
`

/** One published article, including its full text */
export const postBySlugQuery = `
  *[_type == "post" && slug.current == $slug && publishedAt <= now()][0] {
    ${postCardFields},
    body
  }
`

/** Videos added by the doctor, newest first */
export const reelsQuery = `
  *[_type == "reel" && (defined(link) || defined(video.asset))] | order(publishedAt desc)[0...60] {
    _id,
    _type,
    title,
    link,
    description,
    "videoUrl": video.asset->url,
    coverImage { asset, crop, hotspot, alt },
    autoCover { asset }
  }
`

/** Everything on the Research page, newest first */
export const researchQuery = `{
  "papers": *[_type == "scholarlyWork"] | order(year desc, _createdAt desc) {
    _id, title, authors, journal, year, topic, abstract, link, citation,
    "pdfUrl": pdfFile.asset->url
  },
  "posts": *[_type == "researchPost"] | order(coalesce(date, _createdAt) desc) {
    _id, title, link, kind, date, text, image { asset, crop, hotspot, alt }
  },
  "awards": *[_type == "academicHonor"] | order(year desc, _createdAt desc) {
    _id, title, institution, year, text, certificate { asset, crop, hotspot, alt }
  }
}`

/**
 * Text and photos of every page and the contact details, each a single document edited by the client.
 */
export const siteContentQuery = `{
  "home": *[_id == "homePage"][0],
  "contact": *[_id == "clinicContact"][0],
  ${pageNames.map((name) => `"${name}": *[_id == "${name}"][0]`).join(',\n  ')}
}`
