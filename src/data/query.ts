import type {
  Attendee,
  CategoryDatum,
  EventCategory,
  EventItem,
  Order,
  Ticket,
  TicketTier,
} from './types'

// ---- Event search & filtering -------------------------------------------

export interface EventFilters {
  query?: string
  category?: EventCategory | ''
  city?: string
  /** ISO date (YYYY-MM-DD): only events on/after this day. */
  fromDate?: string
}

export function searchEvents(list: EventItem[], query: string): EventItem[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (e) =>
      e.title.toLowerCase().includes(q) ||
      e.venue.toLowerCase().includes(q) ||
      e.city.toLowerCase().includes(q) ||
      e.organizer.toLowerCase().includes(q)
  )
}

export function filterEvents(list: EventItem[], f: EventFilters): EventItem[] {
  let out = list
  if (f.query) out = searchEvents(out, f.query)
  if (f.category) out = out.filter((e) => e.category === f.category)
  if (f.city) out = out.filter((e) => e.city === f.city)
  if (f.fromDate) {
    const from = new Date(f.fromDate).getTime()
    out = out.filter((e) => new Date(e.date).getTime() >= from)
  }
  return out
}

export function publishedEvents(list: EventItem[]): EventItem[] {
  return list.filter((e) => e.status === 'published')
}

export function featuredEvents(list: EventItem[]): EventItem[] {
  return publishedEvents(list).filter((e) => e.featured)
}

export function upcomingEvents(list: EventItem[], limit = 6): EventItem[] {
  const now = Date.now()
  return publishedEvents(list)
    .filter((e) => new Date(e.date).getTime() >= now)
    .sort((a, b) => +new Date(a.date) - +new Date(b.date))
    .slice(0, limit)
}

export function eventBySlug(list: EventItem[], slug: string): EventItem | undefined {
  return list.find((e) => e.slug === slug)
}

export function uniqueCities(list: EventItem[]): string[] {
  return [...new Set(list.map((e) => e.city))].sort()
}

export function tiersForEvent(tiers: TicketTier[], eventId: number): TicketTier[] {
  return tiers.filter((t) => t.eventId === eventId)
}

export function tierRemaining(tier: TicketTier): number {
  return Math.max(0, tier.total - tier.sold)
}

export function eventPriceFrom(tiers: TicketTier[], eventId: number): number {
  const active = tiersForEvent(tiers, eventId).filter((t) => t.active && tierRemaining(t) > 0)
  if (active.length === 0) return 0
  return Math.min(...active.map((t) => t.price))
}

// ---- Dashboard metrics --------------------------------------------------

export interface EventsMetrics {
  totalSales: number
  ticketsSold: number
  revenue: number
  checkInRate: number
}

export function computeMetrics(orders: Order[], tickets: Ticket[]): EventsMetrics {
  const paid = orders.filter((o) => o.status === 'paid')
  const ticketsSold = paid.reduce((s, o) => s + o.lines.reduce((ls, l) => ls + l.qty, 0), 0)
  const revenue = paid.reduce((s, o) => s + o.total, 0)
  const checkedIn = tickets.filter((t) => t.checkedIn).length
  return {
    totalSales: paid.length,
    ticketsSold,
    revenue,
    checkInRate: tickets.length === 0 ? 0 : Math.round((checkedIn / tickets.length) * 100),
  }
}

export function revenueByCategory(events: EventItem[], orders: Order[]): CategoryDatum[] {
  const map = new Map<EventCategory, { events: Set<number>; revenue: number }>()
  const byId = new Map(events.map((e) => [e.id, e]))
  for (const o of orders.filter((o) => o.status === 'paid')) {
    for (const l of o.lines) {
      const ev = byId.get(l.eventId)
      if (!ev) continue
      const entry = map.get(ev.category) ?? { events: new Set(), revenue: 0 }
      entry.events.add(ev.id)
      entry.revenue += l.unitPrice * l.qty
      map.set(ev.category, entry)
    }
  }
  return [...map.entries()].map(([category, v]) => ({
    category,
    events: v.events.size,
    revenue: v.revenue,
  }))
}

export function attendeesByEvent(attendees: Attendee[], eventId: number): Attendee[] {
  return attendees.filter((a) => a.eventId === eventId)
}

export function ordersForEvent(orders: Order[], eventId: number): Order[] {
  return orders.filter((o) => o.lines.some((l) => l.eventId === eventId))
}

export function recentOrders(orders: Order[], limit = 6): Order[] {
  return [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, limit)
}

// ---- Generic pagination -------------------------------------------------

export interface Paged<T> {
  items: T[]
  page: number
  totalPages: number
  total: number
}

export function paginate<T>(list: T[], page: number, perPage: number): Paged<T> {
  const total = list.length
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * perPage
  return { items: list.slice(start, start + perPage), page: safePage, totalPages, total }
}
