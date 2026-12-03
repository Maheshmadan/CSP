import { useState } from 'react'
import { caseStudies, portfolio } from '../../config/site'
import { cn } from '../../lib/cn'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

export default function CaseStudies() {
  const [portfolioOpen, setPortfolioOpen] = useState(false)

  return (
    <section id="case-studies" className="mx-auto max-w-6xl px-6 py-24">
      <div className="mb-16 text-center">
        <h2 className="mb-6 text-5xl font-bold md:text-6xl">Our Case Studies</h2>
        <p className="text-2xl opacity-80">Real results from real creative challenges.</p>
      </div>

      <div className="grid gap-10 md:grid-cols-3">
        {caseStudies.map((c) => (
          <article
            key={c.title}
            className={cn(
              'rounded-wobblyMd border-[3px] border-pencil bg-white p-8 shadow-hard transition-all hover:rotate-0',
              c.rotate,
            )}
          >
            <h3 className="mb-4 text-3xl font-bold">{c.title}</h3>
            <p className="mb-4 text-xl italic">Challenge: {c.challenge}</p>
            <p className={cn('text-xl font-bold', c.accent === 'pen' ? 'text-pen' : 'text-marker')}>Result: {c.result}</p>
          </article>
        ))}
      </div>

      {/* The design includes a "Full Portfolio" popup with no trigger; this button opens it. */}
      <div className="mt-16 text-center">
        <Button size="lg" onClick={() => setPortfolioOpen(true)} aria-haspopup="dialog">
          See our full portfolio
        </Button>
      </div>

      <Modal
        open={portfolioOpen}
        onClose={() => setPortfolioOpen(false)}
        title="Our Full Portfolio"
        className="max-w-5xl rotate-0 sm:p-8"
        titleClassName="mb-12 text-center text-5xl underline decoration-dashed underline-offset-8"
      >
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {portfolio.map((p) => (
            <div key={p.title} className={cn('rounded-wobblyMd border-[3px] border-pencil p-4', p.rotate)}>
              {/* TODO: replace with project thumbnails. */}
              <div className="mb-4 h-48 rounded-wobblyMd bg-muted" aria-hidden />
              <h3 className="text-2xl">{p.title}</h3>
              <p className="opacity-70">{p.text}</p>
            </div>
          ))}
        </div>
      </Modal>
    </section>
  )
}
