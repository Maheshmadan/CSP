import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { navLinks } from '../../config/site'
import Button from '../ui/Button'

export default function Navbar({ onContact }: { onContact: () => void }) {
  const [open, setOpen] = useState(false)

  return (
    <header className="relative z-50">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8" aria-label="Main">
        <a href="#top" className="text-3xl font-bold tracking-tight text-pencil">
          CS <span className="text-marker">Production</span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="text-xl transition-colors hover:text-marker">
              {l.label}
            </a>
          ))}
          <Button onClick={onContact}>Contact</Button>
        </div>

        {/* Mobile menu (the design has no small-screen navigation, so this is added in the same style) */}
        <button
          type="button"
          className="inline-flex h-12 w-12 items-center justify-center rounded-wobblySm border-[3px] border-pencil bg-white shadow-hard btn-press md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X aria-hidden strokeWidth={3} /> : <Menu aria-hidden strokeWidth={3} />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full px-6 md:hidden">
          <ul className="space-y-1 rounded-wobblyMd border-[3px] border-pencil bg-white p-5 shadow-hard-lg">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-wobblySm px-3 py-2 text-2xl hover:bg-postit"
                >
                  {l.label}
                </a>
              </li>
            ))}
            <li className="pt-3">
              <Button
                className="w-full"
                onClick={() => {
                  setOpen(false)
                  onContact()
                }}
              >
                Contact
              </Button>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
