import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ATTENDEES, EVENTS, ORDERS, TICKETS, TIERS } from '@/data/mock'
import type {
  Attendee,
  EventItem,
  Order,
  OrderLine,
  PaymentMethod,
  Ticket,
  TicketTier,
} from '@/data/types'
import type { CartLine } from './cart'
import { FEE_RATE } from './cart'

let seq = 9000
const nextId = () => ++seq

function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function genCode(prefix: string): string {
  return `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`
}

export interface CheckoutPayload {
  buyerName: string
  buyerEmail: string
  payment: PaymentMethod
  items: CartLine[]
}

export interface CheckoutResult {
  order: Order
  tickets: Ticket[]
}

interface EventsState {
  events: EventItem[]
  tiers: TicketTier[]
  orders: Order[]
  tickets: Ticket[]
  attendees: Attendee[]

  // Events
  createEvent: (data: Partial<EventItem> & { title: string; category: EventItem['category'] }) => EventItem
  updateEvent: (id: number, patch: Partial<EventItem>) => void
  publishEvent: (id: number) => void
  endEvent: (id: number) => void

  // Tiers
  addTier: (eventId: number, tier: Omit<TicketTier, 'id' | 'eventId' | 'sold'>) => TicketTier
  updateTier: (id: string, patch: Partial<TicketTier>) => void
  removeTier: (id: string) => void

  // Purchase flow
  checkout: (payload: CheckoutPayload) => CheckoutResult
  checkInTicket: (code: string) => { ok: boolean; ticket?: Ticket; reason?: 'notfound' | 'already' }

  reset: () => void
}

export const useEventsStore = create<EventsState>()(
  persist(
    (set, get) => ({
      events: EVENTS,
      tiers: TIERS,
      orders: ORDERS,
      tickets: TICKETS,
      attendees: ATTENDEES,

      createEvent(data) {
        const id = nextId()
        const event: EventItem = {
          id,
          slug: data.slug || slugify(data.title) || `evento-${id}`,
          title: data.title,
          category: data.category,
          date: data.date || new Date().toISOString(),
          endDate: data.endDate,
          venue: data.venue || '',
          city: data.city || '',
          address: data.address || '',
          cover: data.cover || (() => { const ids=['1470229722913-7c0e2dbbafd3','1429962714451-bb934ecdc4ec','1506157786151-b8491531f063','1540575467063-178a50c2df87','1492684223066-81342ee5ff30','1514525253161-7a46d19cd819','1516450360452-9312f5e86fc7','1459749411175-04bf5292ceea','1533174072545-7a4b6ad7a6c3','1561489413-985b06da5bee','1488590528505-98d2b5aba04b','1558618666-fcd25c85cd64']; return `https://images.unsplash.com/photo-${ids[id%ids.length]}?w=800&h=480&fit=crop&q=70&auto=format` })(),
          description: data.description || '',
          organizer: data.organizer || '',
          status: data.status || 'draft',
          featured: data.featured ?? false,
        }
        set({ events: [event, ...get().events] })
        return event
      },
      updateEvent(id, patch) {
        set({ events: get().events.map((e) => (e.id === id ? { ...e, ...patch } : e)) })
      },
      publishEvent(id) {
        get().updateEvent(id, { status: 'published' })
      },
      endEvent(id) {
        get().updateEvent(id, { status: 'ended' })
      },

      addTier(eventId, tier) {
        const id = `t${eventId}-${nextId()}`
        const full: TicketTier = { ...tier, id, eventId, sold: 0 }
        set({ tiers: [...get().tiers, full] })
        return full
      },
      updateTier(id, patch) {
        set({ tiers: get().tiers.map((t) => (t.id === id ? { ...t, ...patch } : t)) })
      },
      removeTier(id) {
        set({ tiers: get().tiers.filter((t) => t.id !== id) })
      },

      checkout(payload) {
        const subtotal = payload.items.reduce((s, i) => s + i.price * i.qty, 0)
        const fee = Math.round(subtotal * FEE_RATE * 100) / 100
        const orderId = `o-${nextId()}`
        const lines: OrderLine[] = payload.items.map((i) => ({
          tierId: i.tierId,
          tierName: i.tierName,
          eventId: i.eventId,
          eventTitle: i.eventTitle,
          unitPrice: i.price,
          qty: i.qty,
        }))
        const order: Order = {
          id: orderId,
          code: genCode('EVT'),
          createdAt: new Date().toISOString(),
          buyerName: payload.buyerName,
          buyerEmail: payload.buyerEmail,
          lines,
          subtotal,
          fee,
          total: subtotal + fee,
          payment: payload.payment,
          status: payload.payment === 'boleto' ? 'pending' : 'paid',
        }

        // Emit one ticket per quantity. Pending (boleto) orders still emit
        // tickets so they appear in "Meus ingressos" with the order status.
        const newTickets: Ticket[] = []
        const newAttendees: Attendee[] = []
        let n = get().tickets.length
        for (const line of lines) {
          for (let q = 0; q < line.qty; q++) {
            n++
            const code = `TK${genCode('').replace('-', '')}-${line.eventId}`
            const ticket: Ticket = {
              id: `tk-${nextId()}`,
              code,
              orderId,
              eventId: line.eventId,
              eventTitle: line.eventTitle,
              tierId: line.tierId,
              tierName: line.tierName,
              attendeeName: payload.buyerName,
              attendeeEmail: payload.buyerEmail,
              checkedIn: false,
            }
            newTickets.push(ticket)
            newAttendees.push({
              id: nextId(),
              name: payload.buyerName,
              email: payload.buyerEmail,
              eventId: line.eventId,
              ticketCode: code,
              tierName: line.tierName,
              checkedIn: false,
              purchasedAt: order.createdAt,
            })
          }
        }

        // Bump sold counters on the affected tiers.
        const soldByTier = new Map<string, number>()
        for (const l of lines) soldByTier.set(l.tierId, (soldByTier.get(l.tierId) ?? 0) + l.qty)

        set({
          orders: [order, ...get().orders],
          tickets: [...newTickets, ...get().tickets],
          attendees: [...newAttendees, ...get().attendees],
          tiers: get().tiers.map((t) =>
            soldByTier.has(t.id) ? { ...t, sold: t.sold + soldByTier.get(t.id)! } : t
          ),
        })
        return { order, tickets: newTickets }
      },

      checkInTicket(code) {
        const trimmed = code.trim().toUpperCase()
        const ticket = get().tickets.find((t) => t.code.toUpperCase() === trimmed)
        if (!ticket) return { ok: false, reason: 'notfound' }
        if (ticket.checkedIn) return { ok: false, ticket, reason: 'already' }
        const when = new Date().toISOString()
        set({
          tickets: get().tickets.map((t) =>
            t.id === ticket.id ? { ...t, checkedIn: true, checkedInAt: when } : t
          ),
          attendees: get().attendees.map((a) =>
            a.ticketCode === ticket.code ? { ...a, checkedIn: true } : a
          ),
        })
        return { ok: true, ticket: { ...ticket, checkedIn: true, checkedInAt: when } }
      },

      reset() {
        set({ events: EVENTS, tiers: TIERS, orders: ORDERS, tickets: TICKETS, attendees: ATTENDEES })
      },
    }),
    { name: 'ev-events' }
  )
)
