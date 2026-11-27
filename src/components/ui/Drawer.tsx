import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import IconBase from './IconBase'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  side?: 'left' | 'right'
  width?: string
  children?: ReactNode
  footer?: ReactNode
}

export default function Drawer({
  open,
  onClose,
  title,
  side = 'right',
  width = 'max-w-md',
  children,
  footer,
}: Props) {
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return createPortal(
    <div className={`fixed inset-0 z-[80] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-gray-900/60 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <div
        className={`surface-card absolute top-0 flex h-full w-full ${width} flex-col border-themed shadow-theme-xl transition-transform duration-300 ${
          side === 'right'
            ? `right-0 border-l ${open ? 'translate-x-0' : 'translate-x-full'}`
            : `left-0 border-r ${open ? 'translate-x-0' : '-translate-x-full'}`
        }`}
      >
        {title && (
          <header className="flex items-center justify-between border-b border-themed px-5 py-4">
            <h3 className="text-base font-semibold text-heading">{title}</h3>
            <button type="button" aria-label="Fechar" onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <IconBase name="x" size={20} />
            </button>
          </header>
        )}
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="border-t border-themed px-5 py-4">{footer}</footer>}
      </div>
    </div>,
    document.body
  )
}
