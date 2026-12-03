import { caseStudies } from '../../config/site'
import { cn } from '../../lib/cn'
import Button from '../ui/Button'

export default function CaseStudies() {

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

      <div className="mt-16 text-center">
        <Button href="#videos" size="lg">
          See our full portfolio
        </Button>
      </div>
    </section>
  )
}
