import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { initials } from '../lib/format'

export function Icon({ name, size = 24, fill = false, className = '', style }) {
  return (
    <span className={`msym ${fill ? 'fill' : ''} ${className}`} style={{ fontSize: size, ...style }} aria-hidden>
      {name}
    </span>
  )
}

// The logo mark: a rupee "₹" in the same four colours.
export function VMark({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden fill="none" strokeWidth="5.5">
      <path fill="#34A853" stroke="none" d="M10 25.75h7.5L36 45h-7.5z" />
      <path stroke="#4285F4" d="M18 8.5a10 10 0 0 1 0 20h-8" />
      <path stroke="#EA4335" d="M10 8.5h28" />
      <path stroke="#FBBC05" d="M10 18.5h28" />
    </svg>
  )
}

export function Logo({ size = 28 }) {
  return (
    <div className="flex items-center gap-2">
      <VMark size={size} />
      <span className="text-ink-2" style={{ fontSize: size * 0.85, fontWeight: 400, letterSpacing: '-0.01em' }}>
        Pay
      </span>
    </div>
  )
}

export function Avatar({ person, size = 40, ring = false }) {
  const style = { width: size, height: size, fontSize: size * 0.4 }
  if (person?.merchant) {
    return (
      <div className="grid shrink-0 place-items-center rounded-full" style={{ ...style, background: person.color + '33', color: person.color }}>
        <Icon name={person.icon} size={size * 0.55} />
      </div>
    )
  }
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-full font-medium ${ring ? 'ring-4 ring-white/10' : ''}`}
      style={{ ...style, background: person?.color || '#5f6368', color: '#1f1f1f' }}
    >
      {initials(person?.name || '?')}
    </div>
  )
}

export function IconTile({ icon, label, onClick, shape = 'circle', bg, ink }) {
  const square = shape === 'square'
  return (
    <button onClick={onClick} className="group flex w-full flex-col items-center gap-3 rounded-2xl px-1 py-2 text-center outline-none">
      <div
        className={`grid place-items-center transition group-hover:brightness-125 group-focus-visible:ring-2 group-focus-visible:ring-accent ${
          square ? 'h-16 w-16 rounded-[20px]' : 'h-14 w-14 rounded-full'
        }`}
        style={{ background: bg || 'var(--color-tile)', color: ink || 'var(--color-tile-ink)' }}
      >
        <Icon name={icon} size={square ? 30 : 26} />
      </div>
      <span className="line-clamp-2 max-w-[120px] text-sm leading-5 text-ink">{label}</span>
    </button>
  )
}

export function Section({ title, action, children, className = '' }) {
  return (
    <section className={`mt-10 ${className}`}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-normal text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function LinkButton({ children, onClick, icon }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-[15px] font-medium text-accent hover:bg-accent/10">
      {children}
      {icon && <Icon name={icon} size={20} />}
    </button>
  )
}

export function ListRow({ icon, iconNode, title, subtitle, action, onClick, chevron }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-5 rounded-2xl px-4 py-4 text-left hover:bg-surface-2">
      {iconNode || <Icon name={icon} size={26} className="text-accent" />}
      <div className="min-w-0 flex-1">
        <div className="text-base text-ink">{title}</div>
        {subtitle && <div className="mt-0.5 text-sm text-ink-2">{subtitle}</div>}
      </div>
      {action && <span className="text-[15px] font-medium text-accent">{action}</span>}
      {chevron && <Icon name="chevron_right" className="text-ink-2" />}
    </button>
  )
}

export function PillButton({ children, onClick, variant = 'accent', icon, disabled, className = '' }) {
  const styles = {
    accent: 'bg-accent text-on-accent hover:brightness-110',
    tonal: 'bg-surface-2 text-ink hover:bg-[#333537]',
    outline: 'border border-line text-accent hover:bg-accent/10',
    blue: 'bg-tile text-tile-ink hover:brightness-125',
  }
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-medium transition disabled:opacity-40 ${styles[variant]} ${className}`}
    >
      {icon && <Icon name={icon} size={20} />}
      {children}
    </button>
  )
}

export function Modal({ onClose, children, width = 440, className = '' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <motion.div
      className="fixed inset-0 z-40 grid place-items-center bg-black/60 p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <motion.div
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.15 }}
        className={`max-h-[90vh] overflow-y-auto rounded-[28px] bg-surface ${className}`}
        style={{ width }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

export function Page({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-[1120px] px-8 2xl:max-w-[1360px] pb-16 ${className}`}>{children}</div>
}
