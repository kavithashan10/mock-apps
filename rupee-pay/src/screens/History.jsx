import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptySpace } from '../components/Illustrations'
import { Avatar, Icon, Modal, Page, PillButton } from '../components/ui'
import { banks, findPerson } from '../data/mock'
import { fullDate, inr, monthKey, shortDate } from '../lib/format'
import { useApp } from '../state/AppState'

const filters = {
  Status: ['All', 'Paid', 'Received'],
  Date: ['All time', 'This month', 'Last 30 days'],
  Amount: ['Any amount', 'Under ₹500', '₹500 and above'],
}

function Chip({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false)
  const active = value !== options[0]
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex h-10 items-center gap-2 rounded-lg border pl-4 pr-2 text-[15px] ${active ? 'border-transparent bg-[#004a77] text-[#c2e7ff]' : 'border-line text-ink-2 hover:bg-surface'}`}
      >
        {active ? value : label}
        <Icon name="arrow_drop_down" />
      </button>
      {open && (
        <div className="absolute left-0 top-12 z-10 min-w-48 overflow-hidden rounded-xl bg-surface-2 py-2 shadow-xl">
          {options.map((o) => (
            <button
              key={o}
              onClick={() => {
                onChange(o)
                setOpen(false)
              }}
              className="flex w-full items-center justify-between px-4 py-2.5 text-left text-[15px] hover:bg-white/5"
            >
              {o}
              {o === value && <Icon name="check" size={20} className="text-accent" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Receipt({ tx, onClose }) {
  const navigate = useNavigate()
  const person = findPerson(tx.personId)
  const bank = banks.find((b) => b.id === tx.bankId) || banks[0]
  const paid = tx.direction === 'paid'
  return (
    <Modal onClose={onClose} width={460}>
      <div className="p-8 text-center">
        <Avatar person={person} size={64} />
        <div className="mt-3 text-lg">
          {paid ? 'To' : 'From'} {person.name}
        </div>
        <div className="text-sm text-ink-3">{person.upi}</div>
        <div className="mt-5 text-5xl font-light">{inr(tx.amount)}</div>
        {tx.note && <div className="mt-2 text-ink-2">{tx.note}</div>}
        <div className="mt-3 flex items-center justify-center gap-1 text-success">
          <Icon name="check_circle" fill size={20} />
          Completed
        </div>
        <div className="mt-1 text-sm text-ink-3">{fullDate(tx.date)}</div>
        <div className="mt-6 space-y-2 rounded-2xl bg-surface-2 p-4 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-ink-3">UPI transaction ID</span>
            <span>{tx.id.length > 5 ? tx.id : String(tx.amount * 7919 + 63e10).slice(0, 12)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-3">{paid ? 'From' : 'To'}</span>
            <span>
              {bank.name} ••{bank.last4}
            </span>
          </div>
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <PillButton
            variant="tonal"
            icon="chat"
            onClick={() => {
              onClose()
              navigate(`/people/${person.id}`)
            }}
          >
            Open chat
          </PillButton>
          <PillButton onClick={onClose}>Done</PillButton>
        </div>
      </div>
    </Modal>
  )
}

export default function History() {
  const navigate = useNavigate()
  const { transactions } = useApp()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState({ Status: 'All', Date: 'All time', Amount: 'Any amount' })
  const [open, setOpen] = useState(null)

  const list = useMemo(() => {
    const now = new Date()
    return transactions
      .filter((t) => {
        const p = findPerson(t.personId)
        if (q && !`${p.name} ${p.upi} ${t.note}`.toLowerCase().includes(q.toLowerCase())) return false
        if (sel.Status === 'Paid' && t.direction !== 'paid') return false
        if (sel.Status === 'Received' && t.direction !== 'received') return false
        const d = new Date(t.date)
        if (sel.Date === 'This month' && (d.getMonth() !== now.getMonth() || d.getFullYear() !== now.getFullYear())) return false
        if (sel.Date === 'Last 30 days' && now - d > 30 * 864e5) return false
        if (sel.Amount === 'Under ₹500' && t.amount >= 500) return false
        if (sel.Amount === '₹500 and above' && t.amount < 500) return false
        return true
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [transactions, q, sel])

  const groups = list.reduce((acc, t) => {
    const k = monthKey(t.date)
    ;(acc[k] ||= []).push(t)
    return acc
  }, {})

  return (
    <Page className="max-w-[860px] pt-2">
      <div className="flex h-14 items-center gap-3 rounded-full border border-line px-3">
        <button onClick={() => navigate(-1)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface-2">
          <Icon name="arrow_back" />
        </button>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search transactions" className="flex-1 bg-transparent text-[17px] outline-none" />
        <Icon name="mic" className="mx-2 text-ink-2" />
        <Icon name="more_vert" className="mr-2 text-ink-2" />
      </div>

      <div className="mt-5 flex gap-3">
        {Object.entries(filters).map(([label, options]) => (
          <Chip key={label} label={label} options={options} value={sel[label]} onChange={(v) => setSel((s) => ({ ...s, [label]: v }))} />
        ))}
        <button className="flex h-10 items-center gap-2 rounded-lg border border-line pl-4 pr-2 text-[15px] text-ink-2">
          Payment method
          <Icon name="arrow_drop_down" />
        </button>
      </div>

      {list.length === 0 ? (
        <div className="mt-16 flex flex-col items-center">
          <EmptySpace />
          <div className="mt-6 text-lg text-ink">No transactions found</div>
        </div>
      ) : (
        Object.entries(groups).map(([month, items]) => (
          <div key={month} className="mt-8">
            <div className="mb-2 px-4 text-sm font-medium text-ink-2">{month}</div>
            {items.map((t) => {
              const p = findPerson(t.personId)
              const paid = t.direction === 'paid'
              return (
                <button key={t.id} onClick={() => setOpen(t)} className="flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left hover:bg-surface">
                  <Avatar person={p} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-base">{p.name}</div>
                    <div className="text-sm text-ink-3">
                      {shortDate(t.date)}
                      {t.note ? ` · ${t.note}` : ''}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-base ${paid ? 'text-ink' : 'text-success'}`}>
                      {paid ? '-' : '+'}
                      {inr(t.amount)}
                    </div>
                    <div className="text-xs text-ink-3">{paid ? 'Paid' : 'Received'}</div>
                  </div>
                </button>
              )
            })}
          </div>
        ))
      )}
      {open && <Receipt tx={open} onClose={() => setOpen(null)} />}
    </Page>
  )
}
