export type MediaKind = 'image' | 'video'

export interface MediaAsset {
  id: string
  kind: MediaKind
  src: string
  alt: string
  /** Poster image URL for videos (or low-res blur placeholder for images) */
  poster?: string
  width?: number
  height?: number
  aspectRatio?: string
}

export interface Project {
  id: string
  slug: string
  title: string
  location: string
  year: string
  category: 'Residential' | 'Commercial' | 'Hospitality' | 'Interior'
  summary: string
  heroMedia: MediaAsset
  blueprintSvg?: string
  gallery: MediaAsset[]
  featured?: boolean
}

export interface ServiceItem {
  id: string
  number: string
  title: string
  description: string
  previewMedia: MediaAsset
}

export interface MaterialItem {
  id: string
  name: string
  origin: string
  description: string
  media: MediaAsset
}

export interface ProcessStage {
  id: string
  step: string
  title: string
  description: string
  media: MediaAsset
}

export interface Testimonial {
  id: string
  quote: string
  author: string
  role: string
  projectTitle?: string
}

export interface JournalArticle {
  id: string
  slug: string
  title: string
  category: string
  publishedAt: string
  excerpt: string
  coverMedia: MediaAsset
}

export interface EnquiryPayload {
  name: string
  email: string
  phone?: string
  projectType: string
  location?: string
  budgetRange?: string
  message: string
}
