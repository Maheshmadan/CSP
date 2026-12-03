import { cn } from '../../lib/cn'

/** Small sticky-note label used wherever demo/sample content is shown. */
export default function DemoBadge({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-block rotate-1 rounded-wobblySm border-2 border-dashed border-pencil bg-postit px-3 py-1 text-base',
        className,
      )}
    >
      {children}
    </span>
  )
}
