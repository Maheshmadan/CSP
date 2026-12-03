import { User } from 'lucide-react'
import { team } from '../../config/site'
import { cn } from '../../lib/cn'

export default function Team() {
  return (
    <section id="team" className="bg-muted/30 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-20 text-center">
          <h2 className="mb-4 text-5xl font-bold md:text-6xl">Meet the Creative Minds</h2>
          <p className="text-2xl">The humans behind the screens of CS Production.</p>
        </div>
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <div
              key={m.name}
              className={cn('rounded-wobblyMd border-[3px] border-pencil bg-white p-6 text-center shadow-hard transition-all', m.rotate)}
            >
              <div className="mx-auto mb-6 flex h-32 w-32 items-center justify-center overflow-hidden rounded-wobbly border-[3px] border-pencil bg-muted">
                {m.photo ? (
                  <img src={m.photo} alt={`Portrait of ${m.name}`} className="h-full w-full object-cover" />
                ) : (
                  <User aria-hidden className="h-16 w-16 opacity-20" />
                )}
              </div>
              <h3 className="mb-1 text-2xl font-bold">{m.name}</h3>
              <p className={cn('mb-4 text-lg font-bold', m.accent === 'pen' ? 'text-pen' : 'text-marker')}>{m.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
