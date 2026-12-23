import { createImageUrlBuilder } from '@sanity/image-url'
import { sanityClient } from './client'
import type { SanityImage } from './types'

const imageBuilder = createImageUrlBuilder(sanityClient)

/** The part of Sanity's image builder that the website uses. */
interface ImageUrl {
  width: (pixels: number) => ImageUrl
  height: (pixels: number) => ImageUrl
  quality: (percent: number) => ImageUrl
  fit: (mode: 'crop' | 'max' | 'min' | 'fill' | 'clip' | 'scale' | 'fillmax') => ImageUrl
  auto: (mode: 'format') => ImageUrl
  url: () => string
}

/** Stands in for a missing image, so a page never breaks because of one. */
const noImage: ImageUrl = {
  width: () => noImage,
  height: () => noImage,
  quality: () => noImage,
  fit: () => noImage,
  auto: () => noImage,
  url: () => '',
}

type ImageSource = Partial<Omit<SanityImage, '_type'>> | { _ref: string } | string | null | undefined

/** Address of a Sanity photo in the right size, keeping the crop chosen in the dashboard. */
export function urlForImage(source: ImageSource): ImageUrl {
  if (!source) return noImage
  if (typeof source !== 'string' && !('asset' in source && source.asset) && !('_ref' in source))
    return noImage
  try {
    return imageBuilder.image(source as SanityImage).auto('format').fit('max')
  } catch {
    return noImage
  }
}
