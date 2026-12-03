import { useEffect, useState } from 'react'
import CaseStudies from './CaseStudies'
import ContactModal from './ContactModal'
import DemoBanner from './DemoBanner'
import Footer from './Footer'
import Hero from './Hero'
import Navbar from './Navbar'
import Services from './Services'
import Team from './Team'
import Testimonials from './Testimonials'
import Videos from './Videos'

export default function SitePage() {
  const [contactOpen, setContactOpen] = useState(false)
  const [presetService, setPresetService] = useState<string | undefined>()

  const openContact = (service?: string) => {
    setPresetService(service)
    setContactOpen(true)
  }

  // Coming back from #/admin to e.g. #services: scroll once the section exists.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id && !id.startsWith('/')) document.getElementById(id)?.scrollIntoView()
    // #contact opens the enquiry form (shareable link)
    if (id === 'contact') openContact()
  }, [])

  return (
    <div id="top" className="min-h-screen overflow-x-hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-wobblySm focus:border-2 focus:border-pencil focus:bg-postit focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <DemoBanner />
      <Navbar onContact={() => openContact()} />
      <main id="main">
        <Hero />
        <Services onEnquire={openContact} />
        <CaseStudies />
        <Videos />
        <Testimonials />
        <Team />
      </main>
      <Footer onContact={() => openContact()} />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} presetService={presetService} />
    </div>
  )
}
