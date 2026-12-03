import { useState } from 'react'
import { services, type Service } from '../../config/site'
import { cn } from '../../lib/cn'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

const cardBg = { white: 'bg-white', postit: 'bg-postit', sky: 'bg-sky' } as const

export default function Services({ onEnquire }: { onEnquire: (serviceTitle: string) => void }) {
  const [active, setActive] = useState<Service | null>(null)

  return (
    <section id="services" className="border-y-2 border-dashed border-pencil bg-white/40 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-20 text-center">
          <h2 className="mb-4 text-5xl font-bold md:text-6xl">Our Creative Arsenal</h2>
          <p className="wavy-underline inline-block px-4 text-2xl text-pencil/70">Everything you need for viral impact</p>
        </div>

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const Icon = s.icon
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(s)}
                aria-haspopup="dialog"
                className={cn(
                  'group relative block rounded-wobblyMd border-[3px] border-pencil p-8 text-left shadow-hard transition-transform',
                  cardBg[s.card],
                  s.rotate,
                  s.hoverRotate,
                )}
              >
                {s.pin === 'tape' ? (
                  <span className="tape" aria-hidden />
                ) : (
                  <span
                    aria-hidden
                    className={cn(
                      'absolute -top-3 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full border-2 border-pencil',
                      s.pin === 'red' ? 'bg-marker' : 'bg-pen',
                    )}
                  />
                )}
                <span
                  className={cn(
                    'mb-6 flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-pencil transition-colors',
                    s.card === 'postit' && s.pin === 'red'
                      ? 'group-hover:bg-pen group-hover:text-white'
                      : 'group-hover:bg-marker group-hover:text-white',
                  )}
                >
                  <Icon aria-hidden className="h-8 w-8" strokeWidth={2} />
                </span>
                <h3 className="mb-4 text-3xl font-bold">{s.title}</h3>
                <p className="text-xl">{s.summary}</p>
                <span className="mt-4 inline-block text-lg underline decoration-dashed underline-offset-4 opacity-70 group-hover:opacity-100">
                  Read more
                </span>
                {s.isNew && (
                  <span className="absolute bottom-4 right-4 rotate-12 rounded-wobbly bg-marker px-2 py-1 text-sm font-bold text-white">
                    New!
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <Modal
        open={active !== null}
        onClose={() => setActive(null)}
        title={active?.title}
        className={cn(active && cardBg[active.card], active && (active.card === 'white' ? 'rotate-1' : '-rotate-1'))}
      >
        {active && (
          <>
            <p className="mb-6 text-xl">{active.details}</p>
            {active.bullets && (
              <ul className="mb-6 list-disc space-y-2 pl-6 text-lg">
                {active.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            <Button
              variant="accent"
              onClick={() => {
                const title = active.title
                setActive(null)
                onEnquire(title)
              }}
            >
              Enquire about {active.title}
            </Button>
          </>
        )}
      </Modal>
    </section>
  )
}
