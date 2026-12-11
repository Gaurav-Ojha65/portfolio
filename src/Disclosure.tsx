import { useId, useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import './below-fold'

export function Disclosure({
  label,
  openLabel,
  hint,
  defaultOpen = false,
  expanded: controlledExpanded,
  onToggle,
  variant = 'dark',
  className = '',
  children,
}: {
  label: string
  openLabel?: string
  hint?: string
  defaultOpen?: boolean
  expanded?: boolean
  onToggle?: (next: boolean) => void
  variant?: 'dark' | 'light' | 'inline'
  className?: string
  children: ReactNode
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen)
  const isControlled = typeof controlledExpanded === 'boolean'
  const isOpen = isControlled ? controlledExpanded : internalOpen
  const triggerId = useId()
  const panelId = useId()

  const toggle = () => {
    const next = !isOpen
    if (!isControlled) setInternalOpen(next)
    onToggle?.(next)
  }

  return (
    <div
      className={
        `vf-disclosure vf-disclosure--${variant}` +
        (isOpen ? ' is-open' : '') +
        (className ? ` ${className}` : '')
      }
    >
      <button
        type="button"
        id={triggerId}
        className="vf-disclosure-trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span className="vf-disclosure-label">
          {isOpen && openLabel ? openLabel : label}
        </span>
        {hint && <span className="vf-disclosure-hint">{hint}</span>}
        <ChevronDown
          size={14}
          className="vf-disclosure-icon"
          aria-hidden="true"
        />
      </button>
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        hidden={!isOpen}
        className="vf-disclosure-panel"
      >
        {children}
      </div>
    </div>
  )
}
