import type { EventCategory } from '@/data/types'

interface CategoryMeta {
  icon: string
  color: 'brand' | 'success' | 'warning' | 'error' | 'gray'
}

/** Visual metadata per event category (icon + badge color). */
export const CATEGORY_META: Record<EventCategory, CategoryMeta> = {
  show: { icon: 'music', color: 'brand' },
  teatro: { icon: 'theater-masks', color: 'error' },
  curso: { icon: 'file-text', color: 'success' },
  esporte: { icon: 'trophy', color: 'warning' },
  festa: { icon: 'party', color: 'gray' },
}

export const ALL_CATEGORIES: EventCategory[] = ['show', 'teatro', 'curso', 'esporte', 'festa']
