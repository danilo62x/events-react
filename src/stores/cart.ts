import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartLine {
  id: string // `${eventId}|${tierId}`
  eventId: number
  eventSlug: string
  eventTitle: string
  cover: string
  tierId: string
  tierName: string
  price: number
  qty: number
  /** Remaining inventory for this tier at add time (cap qty). */
  remaining: number
}

/** Service fee applied on top of the subtotal at checkout. */
export const FEE_RATE = 0.1

function lineKey(eventId: number, tierId: string): string {
  return `${eventId}|${tierId}`
}

interface CartState {
  items: CartLine[]
  add: (item: Omit<CartLine, 'id' | 'qty'>, qty?: number) => void
  remove: (id: string) => void
  setQty: (id: string, qty: number) => void
  increment: (id: string) => void
  decrement: (id: string) => void
  clear: () => void
  count: () => number
  subtotal: () => number
  fee: () => number
  total: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add(item, qty = 1) {
        const id = lineKey(item.eventId, item.tierId)
        const existing = get().items.find((i) => i.id === id)
        if (existing) {
          const next = Math.min(existing.remaining, existing.qty + qty)
          set({ items: get().items.map((i) => (i.id === id ? { ...i, qty: next } : i)) })
        } else {
          set({ items: [...get().items, { ...item, id, qty: Math.min(item.remaining, qty) }] })
        }
      },
      remove(id) {
        set({ items: get().items.filter((i) => i.id !== id) })
      },
      setQty(id, qty) {
        set({
          items: get().items.map((i) =>
            i.id === id ? { ...i, qty: Math.max(1, Math.min(i.remaining, qty)) } : i
          ),
        })
      },
      increment(id) {
        const i = get().items.find((x) => x.id === id)
        if (i) get().setQty(id, i.qty + 1)
      },
      decrement(id) {
        const i = get().items.find((x) => x.id === id)
        if (i) get().setQty(id, i.qty - 1)
      },
      clear() {
        set({ items: [] })
      },
      count() {
        return get().items.reduce((s, i) => s + i.qty, 0)
      },
      subtotal() {
        return get().items.reduce((s, i) => s + i.price * i.qty, 0)
      },
      fee() {
        return Math.round(get().subtotal() * FEE_RATE * 100) / 100
      },
      total() {
        return get().subtotal() + get().fee()
      },
    }),
    { name: 'ev-cart', partialize: (s) => ({ items: s.items }) }
  )
)
