/**
 * Client-side validation. The PHP API repeats every rule on the server;
 * these only give visitors instant feedback.
 */
import { serviceInterestOptions, videoCategories } from '../config/site'
import type { ContactInput, ReviewInput, VideoInput } from '../services/types'
import { normalizeMediaUrl } from './media'

export type FieldErrors<T> = Partial<Record<keyof T, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** Digits, spaces, + ( ) - . ; 7 to 15 digits in total. */
const PHONE_CHARS_RE = /^\+?[\d\s().-]+$/

export function isValidEmail(email: string) {
  return email.length <= 190 && EMAIL_RE.test(email)
}

export function isValidPhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return PHONE_CHARS_RE.test(phone) && digits.length >= 7 && digits.length <= 15 && phone.length <= 30
}

export function validateContact(v: ContactInput): FieldErrors<ContactInput> {
  const e: FieldErrors<ContactInput> = {}
  const name = v.fullName.trim()
  if (!name) e.fullName = 'Please enter your full name.'
  else if (name.length < 2 || name.length > 120) e.fullName = 'Name must be 2 to 120 characters.'

  const email = v.email.trim()
  if (!email) e.email = 'Please enter your email address.'
  else if (!isValidEmail(email)) e.email = 'Please enter a valid email address, like name@example.com.'

  const phone = v.phone.trim()
  if (!phone) e.phone = 'Please enter your phone number.'
  else if (!isValidPhone(phone)) e.phone = 'Please enter a valid phone number (7 to 15 digits, + allowed).'

  if (!(serviceInterestOptions as readonly string[]).includes(v.serviceInterest))
    e.serviceInterest = 'Please choose what you are interested in.'

  const message = v.message.trim()
  if (!message) e.message = 'Please tell us a little about your project.'
  else if (message.length < 10) e.message = 'Please write at least 10 characters.'
  else if (message.length > 5000) e.message = 'Please keep your message under 5000 characters.'
  return e
}

function isOptionalHttpsUrl(url: string) {
  if (!url) return true
  try {
    return new URL(url).protocol === 'https:' && url.length <= 500
  } catch {
    return false
  }
}

export function validateReview(v: ReviewInput): FieldErrors<ReviewInput> {
  const e: FieldErrors<ReviewInput> = {}
  const name = v.customerName.trim()
  if (name.length < 2 || name.length > 120) e.customerName = 'Customer name must be 2 to 120 characters.'
  if (v.customerTitle.trim().length > 150) e.customerTitle = 'Keep the title under 150 characters.'
  const text = v.reviewText.trim()
  if (text.length < 10 || text.length > 2000) e.reviewText = 'Review must be 10 to 2000 characters.'
  if (!Number.isInteger(v.rating) || v.rating < 1 || v.rating > 5) e.rating = 'Rating must be 1 to 5 stars.'
  if (!isOptionalHttpsUrl(v.profileImage.trim())) e.profileImage = 'Use an https:// image URL, or leave it empty.'
  return e
}

export function validateVideo(v: VideoInput): FieldErrors<VideoInput> {
  const e: FieldErrors<VideoInput> = {}
  const title = v.title.trim()
  if (title.length < 2 || title.length > 150) e.title = 'Title must be 2 to 150 characters.'
  if (v.description.trim().length > 1000) e.description = 'Keep the description under 1000 characters.'
  if (!normalizeMediaUrl(v.youtubeUrl)) e.youtubeUrl = 'Paste a YouTube link or an Instagram reel link.'
  if (!(videoCategories as readonly string[]).includes(v.category)) e.category = 'Please choose a section.'
  if (!Number.isInteger(v.displayOrder) || v.displayOrder < 0 || v.displayOrder > 9999)
    e.displayOrder = 'Display order must be a whole number from 0 to 9999.'
  return e
}

export const hasErrors = (e: object) => Object.keys(e).length > 0
