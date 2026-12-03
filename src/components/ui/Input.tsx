import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '../../lib/cn'

// Field style from the design's contact form.
export const fieldClass =
  'w-full border-[3px] border-pencil rounded-wobbly bg-white p-3 font-body text-xl text-pencil placeholder:text-pencil/40 ' +
  'transition-all focus:bg-paper focus:outline-none focus-visible:outline-[3px] focus-visible:outline-dashed focus-visible:outline-pen'

const errorClass = 'border-marker'

type Extra = { invalid?: boolean }

const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & Extra>(
  ({ className, invalid, ...rest }, ref) => (
    <input ref={ref} aria-invalid={invalid || undefined} className={cn(fieldClass, invalid && errorClass, className)} {...rest} />
  ),
)
Input.displayName = 'Input'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & Extra>(
  ({ className, invalid, ...rest }, ref) => (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(fieldClass, 'min-h-[120px] rounded-wobblySm', invalid && errorClass, className)}
      {...rest}
    />
  ),
)
Textarea.displayName = 'Textarea'

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & Extra>(
  ({ className, invalid, ...rest }, ref) => (
    <select
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(fieldClass, 'cursor-pointer', invalid && errorClass, className)}
      {...rest}
    />
  ),
)
Select.displayName = 'Select'

/** Label + control + error message, wired up for screen readers. */
export function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  optional?: boolean
  children: ReactNode
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xl">
        {label}
        {optional ? <span className="text-base opacity-60"> (optional)</span> : <span className="text-marker" aria-hidden> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-base opacity-70">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-base font-bold text-marker" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/** aria-describedby value for a field rendered inside <Field>. */
export const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined

export default Input
