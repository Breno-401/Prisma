'use client';

// Reused from Breno-401/breno-web/src/components/language/LanguagePopover.tsx.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import styles from './LanguagePopover.module.css'

export type LanguageOption = { value: string; label: string; shortLabel?: string; lang?: string }
export type LanguagePopoverProps = {
  options: readonly LanguageOption[]
  value: string
  onChange: (value: string) => void
  ariaLabel: string
  className?: string
}

/** Visual/keyboard control only. Routing and persistence belong to the consumer. */
export function LanguagePopover({ options, value, onChange, ariaLabel, className = '' }: LanguagePopoverProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const items = useRef<Array<HTMLButtonElement | null>>([])
  const requestedFocus = useRef<number | null>(null)
  const menuId = useId()
  const current = options.find(option => option.value === value) ?? options[0]

  const close = (restoreFocus = false) => {
    setOpen(false)
    if (restoreFocus) trigger.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const selected = Math.max(0, options.findIndex(option => option.value === value))
    items.current[requestedFocus.current ?? selected]?.focus()
    requestedFocus.current = null
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false)
    }
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('keydown', escape, true)
    }
  }, [open, options, value])

  const navigate = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = items.current.indexOf(document.activeElement as HTMLButtonElement)
    let next: number
    if (event.key === 'ArrowDown') next = (index + 1) % options.length
    else if (event.key === 'ArrowUp') next = (index - 1 + options.length) % options.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = options.length - 1
    else return
    event.preventDefault()
    items.current[next]?.focus()
  }

  return (
    <div className={`${styles.root} ${className}`} ref={root} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) close()
    }}>
      <button ref={trigger} className={styles.trigger} type="button" aria-label={ariaLabel}
        aria-haspopup="menu" aria-expanded={open} aria-controls={menuId} disabled={!options.length}
        onClick={() => setOpen(previous => !previous)} onKeyDown={event => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
          event.preventDefault()
          requestedFocus.current = event.key === 'ArrowUp' ? options.length - 1 : Math.max(0, options.findIndex(option => option.value === value))
          setOpen(true)
        }}>
        <span>{current?.shortLabel ?? current?.value.toUpperCase()}</span>
      </button>
      {open && (
        <div id={menuId} className={styles.menu} role="menu" aria-label={ariaLabel} onKeyDown={navigate}>
          {options.map((option, index) => (
            <button key={option.value} ref={node => { items.current[index] = node }} className={styles.option}
              type="button" role="menuitemradio" aria-checked={option.value === value}
              aria-label={`${option.shortLabel ?? option.value.toUpperCase()} ${option.label}`}
              tabIndex={option.value === value ? 0 : -1} lang={option.lang}
              onClick={() => { close(true); onChange(option.value) }}>
              <span className={styles.code}>{option.shortLabel ?? option.value.toUpperCase()}</span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

