import { env, isDemoMode } from '../config/environment'
import { apiRequest } from './api'
import { clone, demoDb, demoDelay, nextId, notFound } from './demoStore'
import type { ContactInput, ContactRequest, ContactSubmitOutcome, EnquiryStatus } from './types'

export interface ContactService {
  submit(input: ContactInput): Promise<ContactSubmitOutcome>
  list(): Promise<ContactRequest[]>
  updateStatus(id: number, status: EnquiryStatus): Promise<ContactRequest>
}

const toPayload = (i: ContactInput) => ({
  fullName: i.fullName.trim(),
  email: i.email.trim(),
  phone: i.phone.trim(),
  serviceInterest: i.serviceInterest,
  message: i.message.trim(),
  website: i.website,
  // Time spent on the form, measured in the browser (avoids client/server clock skew).
  elapsedMs: Math.max(0, Date.now() - i.formStartedAt),
})

const apiContactService: ContactService = {
  async submit(input) {
    await apiRequest('contacts/create.php', { method: 'POST', body: toPayload(input) })
    return 'saved'
  },
  async list() {
    const data = await apiRequest<{ items: ContactRequest[] }>('contacts/list.php')
    return data.items
  },
  async updateStatus(id, status) {
    return apiRequest<ContactRequest>('contacts/update-status.php', { method: 'POST', body: { id, status } })
  },
}

const demoContactService: ContactService = {
  async submit(input) {
    const payload = toPayload(input)
    // Bots that fill the hidden field get a fake success and nothing happens.
    if (payload.website) return 'demo'

    let outcome: ContactSubmitOutcome = 'demo'
    if (env.demoContactEndpoint) {
      const { website: _honeypot, elapsedMs: _elapsed, ...fields } = payload
      const res = await fetch(env.demoContactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(fields),
      }).catch(() => null)
      if (!res || !res.ok) throw new Error('Your enquiry could not be sent. Please try again or email us directly.')
      outcome = 'forwarded'
    } else {
      await demoDelay(700)
    }

    // Visible in the demo admin dashboard until the page is reloaded.
    const now = new Date().toISOString()
    demoDb().contacts.unshift({
      id: nextId(demoDb().contacts),
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      serviceInterest: payload.serviceInterest,
      message: payload.message,
      status: 'new',
      createdAt: now,
      updatedAt: now,
    })
    return outcome
  },
  async list() {
    await demoDelay()
    return clone(demoDb().contacts)
  },
  async updateStatus(id, status) {
    await demoDelay(200)
    const row = demoDb().contacts.find((c) => c.id === id) ?? notFound()
    row.status = status
    row.updatedAt = new Date().toISOString()
    return clone(row)
  },
}

export const contactService: ContactService = isDemoMode ? demoContactService : apiContactService
