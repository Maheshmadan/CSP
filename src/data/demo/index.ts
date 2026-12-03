/**
 * SAMPLE DATA FOR THE GITHUB PAGES DEMO ONLY.
 *
 * Nothing in this folder is a real customer, review or enquiry. It is used only
 * when VITE_APP_MODE=demo. In production, reviews, videos and enquiries come
 * from MariaDB through the PHP API, and this folder is never imported by the API path.
 *
 * Testimonial text comes from the CS Production design mock-up. The starting
 * video list is the agency's own YouTube films and Instagram reels.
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

const clip = (id: number, title: string, youtubeUrl: string, category: string, displayOrder: number): Video => ({
  id,
  title,
  description: '',
  youtubeUrl,
  category,
  displayOrder,
  isPublished: true,
  createdAt: daysAgo(30),
  updatedAt: daysAgo(30),
})

/** Starting list for the demo admin. Edits are kept in this browser and shown on the public page. */
export const demoVideos: Video[] = [
  clip(1, 'Adanchot Documentary', 'https://www.youtube.com/watch?v=eG_hCuK9r90', 'Documentaries', 1),
  clip(2, 'Mahaganpati Documentary', 'https://www.youtube.com/watch?v=3iC2rbgSwXM', 'Documentaries', 2),
  clip(3, 'Adanchot Podcast', 'https://www.youtube.com/watch?v=ifKqHINpDb4', 'Podcasts', 3),
  clip(4, 'Adanchot Podcast', 'https://www.youtube.com/watch?v=orGExGPL1HY', 'Podcasts', 4),
  clip(5, 'Hell Energy', 'https://www.instagram.com/reel/DBbXrJCyvM2/', 'Advertisement', 5),
  clip(6, 'Vankateshwar Chai', 'https://www.instagram.com/reel/DcEDJlVSucY/', 'Advertisement', 6),
  clip(7, 'Matrix Rahatani', 'https://www.instagram.com/reel/DRNAOcBDf7d/', 'Advertisement', 7),
  clip(8, 'Matrix Nigdi', 'https://www.instagram.com/reel/DZU5q4FuC7j/', 'Advertisement', 8),
  clip(9, 'AI Advertisement', 'https://www.instagram.com/reel/DbAzoSkhzX1/', 'Advertisement', 9),
  clip(10, 'Symbiosis', 'https://www.instagram.com/reel/DS2Ea3VghFk/', 'Advertisement', 10),
  clip(11, 'Viral Reel', 'https://www.instagram.com/reel/DLFZE6CIjsh/', 'Viral Reels', 11),
  clip(12, 'Viral Reel', 'https://www.instagram.com/reel/DbN77uqMHNW/', 'Viral Reels', 12),
  clip(13, 'Viral Reel', 'https://www.instagram.com/reel/DQzTGg3DG2f/', 'Viral Reels', 13),
  clip(14, 'Matrix Science Academy', 'https://www.instagram.com/reel/DcdhB7OOuFY/', 'Matrix Science Academy', 14),
  clip(15, 'Matrix Science Academy', 'https://www.instagram.com/reel/DaxRUzjtSRO/', 'Matrix Science Academy', 15),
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
