import { useTranslation } from 'react-i18next'
import Badge from '@/components/ui/Badge'
import type { EventStatus, OrderStatus } from '@/data/types'

type Kind = 'event' | 'order' | 'checkin'

interface Props {
  value: EventStatus | OrderStatus | boolean
  kind?: Kind
}

const EVENT_COLOR: Record<EventStatus, 'success' | 'warning' | 'gray'> = {
  published: 'success',
  draft: 'warning',
  ended: 'gray',
}

const ORDER_COLOR: Record<OrderStatus, 'success' | 'warning'> = {
  paid: 'success',
  pending: 'warning',
}

export default function StatusPill({ value, kind = 'event' }: Props) {
  const { t } = useTranslation()

  if (kind === 'checkin') {
    const inDone = value === true
    return (
      <Badge color={inDone ? 'success' : 'gray'} dot>
        {t(inDone ? 'checkin.done' : 'checkin.pending')}
      </Badge>
    )
  }

  if (kind === 'order') {
    const v = value as OrderStatus
    return (
      <Badge color={ORDER_COLOR[v]} dot>
        {t(`orderStatus.${v}`)}
      </Badge>
    )
  }

  const v = value as EventStatus
  return (
    <Badge color={EVENT_COLOR[v]} dot>
      {t(`eventStatus.${v}`)}
    </Badge>
  )
}
