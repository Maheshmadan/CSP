/**
 * Static website content, taken from the CS Production design.
 * Edit text here; components only render what this file provides.
 *
 * Items marked TODO are placeholders from the design and must be confirmed
 * with the client before going live.
 */
import type { LucideIcon } from 'lucide-react'
import { Clapperboard, Layers, Megaphone, Mic, Smartphone } from 'lucide-react'

export const business = {
  name: 'CS Production',
  tagline: 'Defining the aesthetic of the modern creator economy. One frame at a time.',
  // TODO: confirm the public email with the client.
  email: 'hello@csproduction.studio',
  whatsappDisplay: '+91 78218 72925',
  /** Digits only, with country code. Empty = no WhatsApp link. */
  whatsappNumber: '917821872925',
  officeHours: 'Whenever creativity strikes.',
  /** Leave a URL empty to hide that icon. */
  social: {
    instagram: '', // TODO
    linkedin: '', // TODO
    twitter: '', // TODO
  },
}

export const navLinks = [
  { label: 'Services', href: '#services' },
  { label: 'Case Studies', href: '#case-studies' },
  { label: 'Videos', href: '#videos' },
  { label: 'Team', href: '#team' },
]

export type ServiceCard = 'white' | 'postit' | 'sky'

export interface Service {
  id: string
  title: string
  icon: LucideIcon
  summary: string
  details: string
  bullets?: string[]
  card: ServiceCard
  /** Decoration on the card, as in the design. */
  pin: 'tape' | 'red' | 'blue'
  rotate: string
  hoverRotate: string
  isNew?: boolean
}

export const services: Service[] = [
  {
    id: 'documentaries',
    title: 'Documentaries',
    icon: Clapperboard,
    summary: 'Long-form cinematic storytelling that builds deep brand authority.',
    details:
      "Our cinematic documentaries are designed to tell your brand's deep history and mission. We provide full scripts, professional lighting, multi-camera setups, and expert storytelling that builds immense trust with your audience.",
    bullets: ['Cinematic Color Grading', 'Interviews & On-location Shoots', 'Motion Graphics Support'],
    card: 'white',
    pin: 'tape',
    rotate: 'rotate-1',
    hoverRotate: 'hover:-rotate-1',
  },
  {
    id: 'reels',
    title: 'Viral Reels',
    icon: Smartphone,
    summary: 'Vertical content engineered to stop the scroll and trend instantly.',
    details:
      'High-impact vertical video optimized for Instagram, TikTok, and YouTube Shorts. We focus on hooks, trends, and snappy editing that keeps retention rates through the roof.',
    card: 'postit',
    pin: 'red',
    rotate: '-rotate-2',
    hoverRotate: 'hover:rotate-1',
  },
  {
    id: 'advertising',
    title: 'Advertising',
    icon: Megaphone,
    summary: 'Conversion-focused visuals that grow your revenue through strategic placements.',
    details:
      'Professional ad creation across all social platforms. We help with creative testing, conversion-focused visuals, and high-quality production that turns viewers into buyers.',
    card: 'white',
    pin: 'tape',
    rotate: 'rotate-2',
    hoverRotate: 'hover:-rotate-1',
  },
  {
    id: 'podcasts',
    title: 'Podcasts',
    icon: Mic,
    summary: 'Professional audio & video for shows that establish authority.',
    details:
      'End-to-end podcast production. From studio setup advice to professional multi-cam video editing and audio mastering. We make you sound like a pro.',
    card: 'sky',
    pin: 'blue',
    rotate: '-rotate-1',
    hoverRotate: 'hover:rotate-2',
  },
  {
    id: '3d',
    title: '3D Projects',
    icon: Layers,
    summary: 'High-end CGI, modeling, and motion sequences to give your brand a dimension of depth.',
    details:
      'Custom 3D modeling, product visualizations, and motion animations. Perfect for high-end intros, digital products, and cinematic sequences that require more than real-world footage.',
    card: 'postit',
    pin: 'blue',
    rotate: 'rotate-1',
    hoverRotate: 'hover:-rotate-2',
    isNew: true,
  },
]

/** Options for the contact form. Keep in sync with backend/lib/bootstrap.php (SERVICE_OPTIONS). */
export const serviceInterestOptions = [
  'Documentaries',
  'Viral Reels',
  'Advertising',
  'Podcasts',
  '3D Projects',
  'General enquiry',
] as const

export const caseStudies = [
  {
    title: 'Fashion Forward',
    challenge: 'Low engagement on Instagram reels.',
    result: '450% increase in profile visits.',
    accent: 'marker',
    rotate: '-rotate-1',
  },
  {
    title: 'Tech Talk Series',
    challenge: 'Converting papers into video bits.',
    result: '50k+ new YouTube subscribers.',
    accent: 'pen',
    rotate: 'rotate-1',
  },
  {
    title: 'The Urban Nomad',
    challenge: 'Travel gear in a saturated market.',
    result: '2M+ organic account reach.',
    accent: 'marker',
    rotate: '-rotate-2',
  },
] as const

/** Sections a video can be filed under. The public page groups published videos by this label. */
export const videoCategories = [
  'Documentaries',
  'Podcasts',
  'Advertisement',
  'Viral Reels',
  'Matrix Science Academy',
] as const

export type VideoCategory = (typeof videoCategories)[number]

export const team = [
  { name: 'Leo Sterling', role: 'Founder & Director', accent: 'marker', rotate: '-rotate-1 hover:rotate-1', photo: '' },
  { name: 'Ava Chen', role: 'Head of Content', accent: 'pen', rotate: 'rotate-2 hover:rotate-0', photo: '' },
  { name: 'Marcus Thorne', role: 'Lead Cinematographer', accent: 'marker', rotate: '-rotate-2 hover:rotate-0', photo: '' },
  { name: 'Sophie Bell', role: 'Audio Engineer', accent: 'pen', rotate: 'rotate-1 hover:rotate-0', photo: '' },
] as const
