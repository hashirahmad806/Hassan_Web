import { author } from './author'
import { blockContent } from './blockContent'
import { clinicContact } from './clinicContact'
import { galleryCase } from './galleryCase'
import { homePage } from './homePage'
import { pages } from './pages'
import { post } from './post'
import { reel } from './reel'
import { researchPost } from './researchPost'
import { service } from './service'
import { siteSettings } from './siteSettings'
import { testimonial } from './testimonial'
import { scholarlyWork } from './scholarlyWork'
import { academicHonor } from './academicHonor'

export const schemaTypes = [
  // Single documents
  homePage,
  ...pages.map((page) => page.schema),
  clinicContact,
  // Earlier settings document, no longer used by the website
  siteSettings,
  // Clinical content
  service,
  // Smile transformations
  galleryCase,
  // Patient social proof
  testimonial,
  // Patient education
  post,
  reel,
  author,
  // Academic & Scholarly Works
  scholarlyWork,
  researchPost,
  academicHonor,
  // Portable text blocks
  blockContent,
]

