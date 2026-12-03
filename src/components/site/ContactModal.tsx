import { useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, Info, Loader2, Mail, Phone } from 'lucide-react'
import { env, isDemoMode } from '../../config/environment'
import { business, serviceInterestOptions } from '../../config/site'
import { hasErrors, validateContact, type FieldErrors } from '../../lib/validation'
import { ApiError } from '../../services/api'
import { contactService } from '../../services/contactService'
import type { ContactInput, ContactSubmitOutcome } from '../../services/types'
import Button from '../ui/Button'
import Input, { Field, Select, Textarea, describedBy } from '../ui/Input'
import Modal from '../ui/Modal'

type Values = Omit<ContactInput, 'formStartedAt'>

const empty: Values = {
  fullName: '',
  email: '',
  phone: '',
  serviceInterest: 'General enquiry',
  message: '',
  website: '',
}

function mailtoFor(v: Values) {
  const subject = `Enquiry: ${v.serviceInterest} (${v.fullName})`
  const body = `Name: ${v.fullName}\nEmail: ${v.email}\nPhone: ${v.phone}\nInterested in: ${v.serviceInterest}\n\n${v.message}`
  return `mailto:${business.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export default function ContactModal({
  open,
  onClose,
  presetService,
}: {
  open: boolean
  onClose: () => void
  presetService?: string
}) {
  // Values persist while the page is open, so closing the popup by accident loses nothing.
  const [values, setValues] = useState<Values>(empty)
  const [errors, setErrors] = useState<FieldErrors<ContactInput>>({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<ContactSubmitOutcome | null>(null)
  const startedAt = useRef(Date.now())
  const inFlight = useRef(false)

  // Layout effect: the preset service is in place before the form is first painted.
  useLayoutEffect(() => {
    if (!open) return
    startedAt.current = Date.now()
    setFormError(null)
    if (outcome === 'saved' || outcome === 'forwarded') setOutcome(null)
    if (presetService) setValues((v) => ({ ...v, serviceInterest: presetService }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, presetService])

  const set = (key: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
    if (outcome === 'demo') setOutcome(null)
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (inFlight.current) return // blocks double-clicks and repeated Enter presses
    const input: ContactInput = { ...values, formStartedAt: startedAt.current }
    const found = validateContact(input)
    setErrors(found)
    setFormError(null)
    if (hasErrors(found)) {
      const first = Object.keys(found)[0]
      document.getElementById(`contact-${first}`)?.focus()
      return
    }

    inFlight.current = true
    setSubmitting(true)
    try {
      const result = await contactService.submit(input)
      setOutcome(result)
      if (result !== 'demo') setValues({ ...empty, serviceInterest: values.serviceInterest })
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) {
        setErrors(err.fields as FieldErrors<ContactInput>)
      }
      setFormError(err instanceof Error ? err.message : 'Your enquiry could not be sent. Please try again.')
    } finally {
      inFlight.current = false
      setSubmitting(false)
    }
  }

  const done = outcome === 'saved' || outcome === 'forwarded'

  return (
    <Modal open={open} onClose={onClose} title="Let's Talk!" className="max-w-lg rotate-1" titleClassName="text-center">
      {done ? (
        <div className="space-y-6 text-center" role="status">
          <CheckCircle2 aria-hidden className="mx-auto h-16 w-16 text-pen" />
          <p className="text-2xl">Thank you! Your enquiry has been received.</p>
          <p className="text-xl opacity-80">We&apos;ll get back to you as soon as we can.</p>
          <Button onClick={onClose}>Close</Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5" aria-describedby={isDemoMode ? 'contact-demo-note' : undefined}>
          {isDemoMode && !env.demoContactEndpoint && (
            <p id="contact-demo-note" className="flex gap-2 rounded-wobblySm border-2 border-dashed border-pencil bg-postit p-3 text-lg">
              <Info aria-hidden className="mt-1 h-5 w-5 shrink-0" />
              <span>Demo preview: this form shows how enquiries work, but nothing is sent or saved yet.</span>
            </p>
          )}

          <Field id="contact-fullName" label="Full Name" error={errors.fullName}>
            <Input
              id="contact-fullName"
              name="fullName"
              autoComplete="name"
              value={values.fullName}
              onChange={set('fullName')}
              invalid={!!errors.fullName}
              aria-describedby={describedBy('contact-fullName', errors.fullName)}
              placeholder="Jane Doe"
              maxLength={120}
              required
            />
          </Field>

          <Field id="contact-email" label="Email-ID" error={errors.email}>
            <Input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={values.email}
              onChange={set('email')}
              invalid={!!errors.email}
              aria-describedby={describedBy('contact-email', errors.email)}
              placeholder="your@email.com"
              maxLength={190}
              required
            />
          </Field>

          <Field id="contact-phone" label="Contact Number" error={errors.phone}>
            <Input
              id="contact-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={values.phone}
              onChange={set('phone')}
              invalid={!!errors.phone}
              aria-describedby={describedBy('contact-phone', errors.phone)}
              placeholder="+1 (555) 000-0000"
              maxLength={30}
              required
            />
          </Field>

          <Field id="contact-serviceInterest" label="Interested In" error={errors.serviceInterest}>
            <Select
              id="contact-serviceInterest"
              name="serviceInterest"
              value={values.serviceInterest}
              onChange={set('serviceInterest')}
              invalid={!!errors.serviceInterest}
              aria-describedby={describedBy('contact-serviceInterest', errors.serviceInterest)}
            >
              {serviceInterestOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </Select>
          </Field>

          <Field id="contact-message" label="Message" error={errors.message}>
            <Textarea
              id="contact-message"
              name="message"
              value={values.message}
              onChange={set('message')}
              invalid={!!errors.message}
              aria-describedby={describedBy('contact-message', errors.message)}
              placeholder="Tell us about your project, timeline and budget…"
              rows={4}
              maxLength={5000}
              required
            />
          </Field>

          {/* Honeypot: hidden from people and screen readers; bots tend to fill it in. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={set('website')}
            />
          </div>

          {formError && (
            <p className="rounded-wobblySm border-2 border-marker bg-white p-3 text-lg font-bold text-marker" role="alert">
              {formError}
            </p>
          )}

          {outcome === 'demo' ? (
            <div className="space-y-3 rounded-wobblySm border-[3px] border-pencil bg-postit p-4" role="status">
              <p className="text-xl font-bold">Demo mode: your enquiry was NOT sent.</p>
              <p className="text-lg">
                This preview site has no live backend yet, so nothing was sent or saved. Your details are still in the
                form. To reach {business.name} now:
              </p>
              <div className="flex flex-wrap gap-3">
                <Button href={mailtoFor(values)} size="sm" variant="secondary">
                  <Mail aria-hidden className="h-5 w-5" /> Email this enquiry
                </Button>
                {business.whatsappNumber && (
                  <Button href={`https://wa.me/${business.whatsappNumber}`} target="_blank" rel="noopener noreferrer" size="sm" variant="secondary">
                    <Phone aria-hidden className="h-5 w-5" /> WhatsApp us
                  </Button>
                )}
              </div>
              <p className="text-base opacity-70">For the demo, it also appears in the demo admin dashboard until you reload the page.</p>
            </div>
          ) : (
            <Button type="submit" variant="accent" size="lg" className="mt-2 w-full" disabled={submitting} aria-busy={submitting}>
              {submitting ? (
                <>
                  <Loader2 aria-hidden className="h-6 w-6 animate-spin" /> Sending…
                </>
              ) : (
                'Send Inquiry'
              )}
            </Button>
          )}
        </form>
      )}
    </Modal>
  )
}
