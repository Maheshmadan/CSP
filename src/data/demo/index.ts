/**
 * SAMPLE DATA FOR THE GITHUB PAGES DEMO ONLY.
 *
 * Nothing in this folder is a real customer, review or enquiry. It is used only
 * when VITE_APP_MODE=demo. In production, reviews, videos and enquiries come
 * from MariaDB through the PHP API, and this folder is never imported by the API path.
 *
 * Testimonial text comes from the CS Production design mock-up. Videos are
 * Blender Foundation open movies used as stand-ins for the agency's own work.
 */
import type { ContactRequest, Review, Video } from '../../services/types'

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString()

export const demoReviews: Review[] = [
  {
    id: 1,
    customerName: 'James Miller',
    customerTitle: 'CEO, Urban Trend',
    reviewText:
      "CS Production didn't just make a video; they captured our soul. Our engagement numbers have never been higher.",
    rating: 5,
    profileImage: '',
    isPublished: true,
    createdAt: daysAgo(40),
    updatedAt: daysAgo(40),
  },
  {
    id: 2,
    customerName: 'Sarah Jenkins',
    customerTitle: 'Marketing Lead, Nexus Tech',
    reviewText:
      'The advertising strategy they implemented was a game-changer. Our ROI increased by 3x in just two months.',
    rating: 5,
    profileImage: '',
    isPublished: true,
    createdAt: daysAgo(25),
    updatedAt: daysAgo(25),
  },
  {
    id: 3,
    customerName: 'David K.',
    customerTitle: 'Content Creator',
    reviewText:
      "Simply the best in the business. Their 3D intro completely elevated our YouTube channel's production value.",
    rating: 4,
    profileImage: '',
    isPublished: true,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(12),
  },
  {
    id: 4,
    customerName: 'Priya Raman',
    customerTitle: 'Host, The Founder Files podcast',
    reviewText: 'Draft review awaiting approval: the podcast edits came back fast and sounded fantastic.',
    rating: 5,
    profileImage: '',
    isPublished: false,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
]

export const demoVideos: Video[] = [
  {
    id: 1,
    title: 'Sample: Cinematic VFX Short',
    description: 'Stand-in for a documentary or brand film. (Tears of Steel, Blender open movie.)',
    youtubeUrl: 'https://www.youtube.com/watch?v=R6MlUcmOul8',
    displayOrder: 1,
    isPublished: true,
    createdAt: daysAgo(60),
    updatedAt: daysAgo(60),
  },
  {
    id: 2,
    title: 'Sample: Animated Story',
    description: 'Stand-in for a 3D project or animated intro. (Sprite Fright, Blender open movie.)',
    youtubeUrl: 'https://www.youtube.com/watch?v=_cMxraX_5RE',
    displayOrder: 2,
    isPublished: true,
    createdAt: daysAgo(45),
    updatedAt: daysAgo(45),
  },
  {
    id: 3,
    title: 'Sample: Action Sequence',
    description: 'Stand-in for an advertising spot. (Agent 327, Blender open movie.)',
    youtubeUrl: 'https://www.youtube.com/watch?v=mN0zPOpADL4',
    displayOrder: 3,
    isPublished: true,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(30),
  },
  {
    id: 4,
    title: 'Sample: Short-form Comedy',
    description: 'Stand-in for a viral reel. (Caminandes 2, Blender animated short.)',
    youtubeUrl: 'https://www.youtube.com/watch?v=Z4C82eyhwgU',
    displayOrder: 4,
    isPublished: false,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
]

/** Fictional enquiries for the demo admin dashboard (reserved example.* domains). */
export const demoContacts: ContactRequest[] = [
  {
    id: 3,
    fullName: 'Alex Demo',
    email: 'alex.demo@example.com',
    phone: '+1 555 0100',
    serviceInterest: 'Viral Reels',
    message: 'Sample enquiry: we need 12 vertical reels for a product launch next month.',
    status: 'new',
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: 2,
    fullName: 'Jordan Sample',
    email: 'jordan.sample@example.net',
    phone: '+44 20 7946 0000',
    serviceInterest: 'Podcasts',
    message: 'Sample enquiry: looking for multi-cam video editing for a weekly podcast.',
    status: 'contacted',
    createdAt: daysAgo(6),
    updatedAt: daysAgo(4),
  },
  {
    id: 1,
    fullName: 'Taylor Example',
    email: 'taylor@example.org',
    phone: '+91 98765 43210',
    serviceInterest: 'Documentaries',
    message: 'Sample enquiry: a 10-minute company history documentary for our anniversary.',
    status: 'closed',
    createdAt: daysAgo(20),
    updatedAt: daysAgo(15),
  },
]
