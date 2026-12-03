/** Shapes shared by the demo data and the PHP API (camelCase JSON). */

export type EnquiryStatus = 'new' | 'contacted' | 'closed'

export interface ContactRequest {
  id: number
  fullName: string
  email: string
  phone: string
  serviceInterest: string
  message: string
  status: EnquiryStatus
  createdAt: string
  updatedAt: string
}

export interface ContactInput {
  fullName: string
  email: string
  phone: string
  serviceInterest: string
  message: string
  /** Honeypot: must stay empty. */
  website: string
  /** ms timestamp when the form was opened (basic bot timing check). */
  formStartedAt: number
}

/**
 * What actually happened to an enquiry, so the UI never claims more than is true.
 *  saved     -> stored in MariaDB via the PHP API
 *  forwarded -> delivered to the configured demo form endpoint
 *  demo      -> NOT sent or saved anywhere (demo mode without an endpoint)
 */
export type ContactSubmitOutcome = 'saved' | 'forwarded' | 'demo'

export interface Review {
  id: number
  customerName: string
  customerTitle: string
  reviewText: string
  rating: number
  profileImage: string
  isPublished: boolean
  createdAt: string
  updatedAt: string
}

export type ReviewInput = Pick<
  Review,
  'customerName' | 'customerTitle' | 'reviewText' | 'rating' | 'profileImage' | 'isPublished'
>

export interface Video {
  id: number
  title: string
  description: string
  /** YouTube watch URL or Instagram reel URL. */
  youtubeUrl: string
  /** Which block of the public work section this video belongs to. */
  category: string
  displayOrder: number
  isPublished: boolean
  createdAt: string
  updatedAt: string
}

export type VideoInput = Pick<Video, 'title' | 'description' | 'youtubeUrl' | 'category' | 'displayOrder' | 'isPublished'>

export interface AdminUser {
  id: number
  name: string
  email: string
}

export interface AdminSession {
  authenticated: boolean
  user: AdminUser | null
  /** True when this is the mock admin of the GitHub Pages demo. */
  demo: boolean
}
