// ---- Domain types for the Events & Ticketing template ------------------

export type EventCategory = 'show' | 'teatro' | 'curso' | 'esporte' | 'festa'

export type EventStatus = 'published' | 'draft' | 'ended'

export interface TicketTier {
  id: string
  eventId: number
  name: string // "1º Lote", "Pista", "VIP"
  price: number
  total: number
  sold: number
  /** Tier sold out / closed flag (independent of remaining count). */
  active: boolean
}

export interface EventItem {
  id: number
  slug: string
  title: string
  category: EventCategory
  date: string // ISO start datetime
  endDate?: string
  venue: string
  city: string
  address: string
  cover: string
  description: string
  organizer: string
  status: EventStatus
  featured?: boolean
  lat?: number
  lng?: number
}

export type OrderStatus = 'paid' | 'pending'
export type PaymentMethod = 'card' | 'pix' | 'boleto'

export interface OrderLine {
  tierId: string
  tierName: string
  eventId: number
  eventTitle: string
  unitPrice: number
  qty: number
}

export interface Order {
  id: string
  code: string
  createdAt: string
  buyerName: string
  buyerEmail: string
  lines: OrderLine[]
  subtotal: number
  fee: number
  total: number
  payment: PaymentMethod
  status: OrderStatus
}

export interface Ticket {
  id: string
  code: string // QR payload
  orderId: string
  eventId: number
  eventTitle: string
  tierId: string
  tierName: string
  attendeeName: string
  attendeeEmail: string
  checkedIn: boolean
  checkedInAt?: string
}

export interface Attendee {
  id: number
  name: string
  email: string
  eventId: number
  ticketCode: string
  tierName: string
  checkedIn: boolean
  purchasedAt: string
}

// ---- Dashboard metric helpers -------------------------------------------

export interface PeriodSeries {
  categories: string[]
  sales: number[]
  revenue: number[]
}

export interface CategoryDatum {
  category: EventCategory
  events: number
  revenue: number
}
