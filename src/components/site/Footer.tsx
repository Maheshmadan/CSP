import type { LucideIcon } from 'lucide-react'
import { Instagram, Linkedin, Mail, Phone, Twitter } from 'lucide-react'
import { business } from '../../config/site'

const whatsappUrl = business.whatsappNumber ? `https://wa.me/${business.whatsappNumber}` : ''

const socials: { label: string; href: string; icon: LucideIcon; hover: string }[] = [
  { label: 'Instagram', href: business.social.instagram, icon: Instagram, hover: 'hover:bg-pen' },
  { label: 'LinkedIn', href: business.social.linkedin, icon: Linkedin, hover: 'hover:bg-pen' },
  { label: 'WhatsApp', href: whatsappUrl, icon: Phone, hover: 'hover:bg-whatsapp' },
  { label: 'Twitter / X', href: business.social.twitter, icon: Twitter, hover: 'hover:bg-pen' },
  { label: 'Email', href: `mailto:${business.email}`, icon: Mail, hover: 'hover:bg-marker' },
].filter((s) => s.href)

export default function Footer({ onContact }: { onContact: () => void }) {
  return (
    <footer className="pb-12 pt-24">
      <div className="mx-auto max-w-6xl border-t-2 border-dashed border-pencil px-6 pt-12">
        <div className="mb-16 grid gap-12 md:grid-cols-2">
          <div>
            <p className="wavy-underline mb-6 inline-block font-heading text-3xl font-bold">{business.name}</p>
            <p className="mb-6 max-w-sm text-2xl">{business.tagline}</p>
            <div className="flex flex-wrap gap-4">
              {socials.map(({ label, href, icon: Icon, hover }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`flex h-12 w-12 items-center justify-center rounded-wobbly border-2 border-pencil transition-colors hover:text-white ${hover}`}
                >
                  <Icon aria-hidden className="h-6 w-6" />
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end md:text-right">
            <p className="mb-6 font-heading text-2xl font-bold">Talk to Us</p>
            <a href={`mailto:${business.email}`} className="mb-4 text-xl hover:text-marker">
              {business.email}
            </a>
            {whatsappUrl ? (
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-xl font-bold underline hover:text-marker">
                WhatsApp: {business.whatsappDisplay}
              </a>
            ) : (
              <p className="text-xl font-bold underline">WhatsApp: {business.whatsappDisplay}</p>
            )}
            <button type="button" onClick={onContact} className="mt-4 text-xl underline decoration-dashed underline-offset-4 hover:text-marker">
              Send us an enquiry
            </button>
            <div className="mt-6 rotate-2 rounded-wobbly border-2 border-dashed border-pencil bg-muted/30 p-4">
              <span className="font-bold">Office hours:</span>
              <br />
              {business.officeHours}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 border-t border-muted pt-8 text-center text-lg sm:flex-row sm:justify-between">
          <p className="opacity-60">
            © {new Date().getFullYear()} {business.name}. Drawn with ♥ for the creative community.
          </p>
          {/* Deliberately subtle: admin access is not part of the main navigation. */}
          <a href="#/admin" className="text-base opacity-50 hover:text-marker hover:opacity-100">
            Admin login
          </a>
        </div>
      </div>
    </footer>
  )
}
