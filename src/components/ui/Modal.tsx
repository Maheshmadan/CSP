import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CircleX } from 'lucide-react'
import { cn } from '../../lib/cn'

/**
 * Accessible version of the design's popups (fixed overlay, wobbly white card).
 * Closes on Escape, on backdrop click and with the X button; traps Tab focus
 * and gives focus back to whatever opened it.
 */
export default function Modal({
  open,
  onClose,
  title,
  children,
  className,
  titleClassName,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  className?: string
  titleClassName?: string
}) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const panel = panelRef.current
    const focusables = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select, textarea, iframe, [tabindex]:not([tabindex="-1"])',
            ),
          )
        : []
    // Focus the first form control if there is one, otherwise the panel.
    const firstField = panel?.querySelector<HTMLElement>('input:not([tabindex="-1"]), select, textarea')
    ;(firstField ?? panel)?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current()
      } else if (e.key === 'Tab') {
        const items = focusables()
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previouslyFocused?.focus?.()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative my-8 w-full max-w-xl rounded-wobblyMd border-[4px] border-pencil bg-white p-8 shadow-hard-lg focus:outline-none sm:p-10',
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 text-3xl transition-colors hover:text-marker"
        >
          <CircleX aria-hidden className="h-8 w-8" strokeWidth={2} />
        </button>
        <h2 id={titleId} className={cn('mb-4 pr-10 text-4xl', titleClassName)}>
          {title}
        </h2>
        {children}
      </div>
    </div>,
    document.body,
  )
}
