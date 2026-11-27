import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useEventsStore } from '@/stores/events'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase'
import type { Ticket } from '@/data/types'

type Result =
  | { kind: 'success'; ticket: Ticket }
  | { kind: 'already'; ticket: Ticket }
  | { kind: 'notfound'; code: string }

export default function CheckinScanner() {
  const { t } = useTranslation()
  const [code, setCode] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const checkIn = useEventsStore((s) => s.checkInTicket)
  const notify = useUiStore((s) => s.notify)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const value = code.trim()
    if (!value) return
    const res = checkIn(value)
    if (res.ok && res.ticket) {
      setResult({ kind: 'success', ticket: res.ticket })
      notify(t('checkin.success'), 'success')
    } else if (res.reason === 'already' && res.ticket) {
      setResult({ kind: 'already', ticket: res.ticket })
      notify(t('checkin.alreadyToast'), 'warning')
    } else {
      setResult({ kind: 'notfound', code: value })
      notify(t('checkin.notfoundToast'), 'error')
    }
    setCode('')
  }

  return (
    <div className="surface-card rounded-2xl border p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name="scan" size={22} />
        </span>
        <div>
          <h3 className="font-semibold text-heading">{t('checkin.scannerTitle')}</h3>
          <p className="text-sm text-muted">{t('checkin.scannerDesc')}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <IconBase name="qr-code" size={18} />
          </span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t('checkin.placeholder')}
            className="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent pl-10 pr-3 font-mono text-sm text-body"
          />
        </div>
        <button
          type="submit"
          className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          <IconBase name="check" size={16} />
          {t('checkin.validate')}
        </button>
      </form>

      {result && (
        <div
          className={`mt-5 flex items-start gap-3 rounded-xl border p-4 ${
            result.kind === 'success'
              ? 'border-success-200 bg-success-50 dark:border-success-500/30 dark:bg-success-500/10'
              : result.kind === 'already'
                ? 'border-warning-200 bg-warning-50 dark:border-warning-500/30 dark:bg-warning-500/10'
                : 'border-error-200 bg-error-50 dark:border-error-500/30 dark:bg-error-500/10'
          }`}
        >
          <IconBase
            name={result.kind === 'success' ? 'check-circle' : result.kind === 'already' ? 'info' : 'x'}
            size={22}
            className={
              result.kind === 'success'
                ? 'text-success-600'
                : result.kind === 'already'
                  ? 'text-warning-600'
                  : 'text-error-600'
            }
          />
          <div className="text-sm">
            {result.kind === 'notfound' ? (
              <>
                <p className="font-semibold text-error-700 dark:text-error-400">{t('checkin.notfound')}</p>
                <p className="font-mono text-error-600 dark:text-error-400">{result.code}</p>
              </>
            ) : (
              <>
                <p
                  className={`font-semibold ${
                    result.kind === 'success'
                      ? 'text-success-700 dark:text-success-400'
                      : 'text-warning-700 dark:text-warning-500'
                  }`}
                >
                  {t(result.kind === 'success' ? 'checkin.validated' : 'checkin.already')}
                </p>
                <p className="text-body">
                  {result.ticket.attendeeName} · {result.ticket.tierName}
                </p>
                <p className="text-muted">{result.ticket.eventTitle}</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
