import { Star } from 'lucide-react'
import { cn } from '../../lib/cn'

/** Read-only star rating. */
export default function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn('inline-flex gap-0.5', className)} role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          strokeWidth={2.5}
          className={cn('h-5 w-5 text-pencil', n <= rating ? 'fill-postit' : 'fill-transparent opacity-30')}
        />
      ))}
    </span>
  )
}

/** Accessible 1-5 star picker for the admin review form (radio group). */
export function StarInput({ value, onChange, id }: { value: number; onChange: (v: number) => void; id: string }) {
  return (
    <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className="cursor-pointer">
          <input
            type="radio"
            name={id}
            value={n}
            checked={value === n}
            onChange={() => onChange(n)}
            className="peer sr-only"
          />
          <span className="sr-only">{n} star{n > 1 ? 's' : ''}</span>
          <Star
            aria-hidden
            strokeWidth={2.5}
            className={cn(
              'h-8 w-8 rounded-sm text-pencil transition-transform hover:scale-110 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-dashed peer-focus-visible:outline-pen',
              n <= value ? 'fill-postit' : 'fill-transparent opacity-40',
            )}
          />
        </label>
      ))}
    </div>
  )
}
