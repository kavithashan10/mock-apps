import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Avatar, Icon, Modal, PillButton } from '../components/ui'
import { contacts, findPerson, merchants } from '../data/mock'
import { inr, shortDate } from '../lib/format'
import { useApp } from '../state/AppState'

function PersonList({ activeId }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const q = (params.get('q') || '').toLowerCase()
  const match = (p) => !q || `${p.name} ${p.upi} ${p.phone || ''}`.toLowerCase().includes(q)
  const looksLikeUpi = /^[\w.-]+@[\w]+$/.test(q)

  const Row = (p) => (
    <button
      key={p.id}
      onClick={() => navigate(`/people/${p.id}`)}
      className={`flex w-full items-center gap-4 rounded-2xl px-3 py-2.5 text-left ${activeId === p.id ? 'bg-nav/60' : 'hover:bg-surface-2'}`}
    >
      <Avatar person={p} size={44} />
      <div className="min-w-0">
        <div className="truncate">{p.name}</div>
        <div className="truncate text-sm text-ink-3">{p.merchant ? p.upi : p.phone}</div>
      </div>
    </button>
  )

  return (
    <div className="flex h-full w-[340px] shrink-0 flex-col overflow-y-auto border-r border-line/50 px-3 py-4">
      {looksLikeUpi && (
        <div className="mb-3 rounded-2xl bg-surface-2 p-4 text-sm">
          <div className="text-ink-2">Pay to UPI ID</div>
          <div className="mt-1 text-base">{q}</div>
          <div className="mt-1 text-ink-3">Demo: new UPI IDs are not supported, pick a contact below.</div>
        </div>
      )}
      <div className="px-3 pb-2 text-sm font-medium text-ink-2">People</div>
      {contacts.filter(match).map(Row)}
      <div className="px-3 pb-2 pt-5 text-sm font-medium text-ink-2">Businesses</div>
      {merchants.filter(match).map(Row)}
      {!contacts.some(match) && !merchants.some(match) && <div className="px-3 py-6 text-ink-3">No one matches “{q}”</div>}
    </div>
  )
}

function RequestModal({ person, onClose }) {
  const { requestMoney } = useApp()
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const send = () => {
    requestMoney(person.id, parseFloat(amount), note)
    onClose()
  }
  return (
    <Modal onClose={onClose} width={420}>
      <div className="flex flex-col items-center p-8">
        <Avatar person={person} size={56} />
        <div className="mt-3 text-lg">Request from {person.name}</div>
        <div className="mt-6 flex items-baseline">
          <span className="text-4xl font-light">₹</span>
          <input
            autoFocus
            value={amount}
            placeholder="0"
            onChange={(e) => /^\d{0,6}(\.\d{0,2})?$/.test(e.target.value) && setAmount(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && amount > 0 && send()}
            className="bg-transparent text-center text-6xl font-light outline-none"
            style={{ width: `${Math.max(1, amount.length) + 0.4}ch` }}
          />
        </div>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What's this for?" className="mt-6 w-full rounded-full bg-surface-2 px-5 py-3 text-center outline-none" />
        <PillButton disabled={!(amount > 0)} onClick={send} className="mt-6 w-full">
          Request {amount > 0 ? inr(parseFloat(amount)) : ''}
        </PillButton>
      </div>
    </Modal>
  )
}

function Bubble({ item, person }) {
  const { openPay, declineRequest } = useApp()

  if (item.kind === 'text')
    return (
      <div className="ml-auto max-w-[60%] rounded-3xl rounded-br-md bg-tile px-5 py-3 text-tile-ink">
        {item.text}
        <div className="mt-1 text-right text-[11px] opacity-70">{shortDate(item.date)}</div>
      </div>
    )

  if (item.kind === 'incoming-request')
    return (
      <div className="w-[340px] rounded-3xl border border-accent/60 bg-surface p-5">
        <div className="text-sm font-medium text-ink-2">{person.name.split(' ')[0]} is requesting</div>
        <div className="mt-2 text-4xl font-light">{inr(item.amount)}</div>
        {item.note && <div className="mt-2 text-sm text-ink-2">{item.note}</div>}
        <div className="mt-5 flex gap-3">
          <PillButton icon="check" onClick={() => openPay({ personId: person.id, amount: item.amount, note: item.note, requestId: item.id })}>
            Pay
          </PillButton>
          <PillButton variant="outline" icon="close" onClick={() => declineRequest(item.id)}>
            Decline
          </PillButton>
        </div>
      </div>
    )

  if (item.kind === 'outgoing-request')
    return (
      <div className="ml-auto w-[260px] rounded-3xl bg-surface p-5">
        <div className="text-sm text-ink-2">You requested</div>
        <div className="mt-1 text-3xl font-light">{inr(item.amount)}</div>
        {item.note && <div className="mt-1 text-sm text-ink-2">{item.note}</div>}
        <div className="mt-3 flex items-center gap-1 text-sm text-[#fdd663]">
          <Icon name="schedule" size={18} />
          Pending · {shortDate(item.date)}
        </div>
      </div>
    )

  const paid = item.direction === 'paid'
  return (
    <div className={`w-[260px] rounded-3xl p-5 ${paid ? 'ml-auto bg-surface-2' : 'bg-surface'}`}>
      <div className="text-3xl font-light">{inr(item.amount)}</div>
      {item.note && <div className="mt-1 text-sm text-ink-2">{item.note}</div>}
      <div className="mt-3 flex items-center gap-1.5 text-sm text-ink-2">
        <Icon name="check_circle" fill size={18} className="text-success" />
        {paid ? 'Paid' : 'Received'} · {shortDate(item.date)}
        <Icon name="chevron_right" size={18} className="ml-auto text-accent" />
      </div>
    </div>
  )
}

function Chat({ person }) {
  const { transactions, requests, messages, openPay, sendMessage } = useApp()
  const [text, setText] = useState('')
  const [requesting, setRequesting] = useState(false)
  const end = useRef(null)

  const items = [
    ...transactions.filter((t) => t.personId === person.id).map((t) => ({ ...t, kind: 'tx' })),
    ...requests.filter((r) => r.personId === person.id).map((r) => ({ ...r, kind: 'incoming-request' })),
    ...(messages[person.id] || []).map((m) => ({ ...m, kind: m.request ? 'outgoing-request' : 'text' })),
  ].sort((a, b) => new Date(a.date) - new Date(b.date))

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [items.length, person.id])

  const send = () => {
    if (!text.trim()) return
    sendMessage(person.id, text.trim())
    setText('')
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex items-center gap-4 border-b border-line/50 px-6 py-3">
        <Avatar person={person} size={44} />
        <div className="flex-1">
          <div className="text-lg">{person.name}</div>
          <div className="text-sm text-ink-3">{person.merchant ? person.upi : person.phone}</div>
        </div>
        <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface-2">
          <Icon name="call" className="text-ink-2" />
        </button>
        <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface-2">
          <Icon name="more_vert" className="text-ink-2" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-6">
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center text-ink-3">
            <Avatar person={person} size={80} />
            <div className="mt-4 text-lg text-ink">{person.name}</div>
            <div className="mt-1">{person.upi}</div>
            <div className="mt-4 text-sm">Payments and messages with {person.name.split(' ')[0]} will show up here</div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((it) => (
              <Bubble key={it.kind + it.id} item={it} person={person} />
            ))}
            <div ref={end} />
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 px-6 py-4">
        <PillButton variant="blue" className="px-8" onClick={() => openPay({ personId: person.id })}>
          Pay
        </PillButton>
        {!person.merchant && (
          <PillButton variant="blue" className="px-8" onClick={() => setRequesting(true)}>
            Request
          </PillButton>
        )}
        <label className="flex h-12 flex-1 items-center rounded-full border border-line px-5 focus-within:border-accent">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Message…"
            className="flex-1 bg-transparent outline-none"
          />
          <button onClick={send} className="text-accent disabled:opacity-40" disabled={!text.trim()}>
            <Icon name="send" />
          </button>
        </label>
      </div>
      {requesting && <RequestModal person={person} onClose={() => setRequesting(false)} />}
    </div>
  )
}

export default function People() {
  const { id } = useParams()
  const person = id && findPerson(id)

  return (
    <div className="mx-auto flex h-[calc(100vh-88px)] w-full max-w-[1120px] 2xl:max-w-[1360px] overflow-hidden px-8 pb-6">
      <div className="flex w-full overflow-hidden rounded-[28px] bg-surface">
        <PersonList activeId={id} />
        {person ? (
          <Chat key={person.id} person={person} />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center text-ink-3">
            <Icon name="forum" size={56} />
            <div className="mt-4 text-lg text-ink">Pick someone to pay</div>
            <div className="mt-1 text-sm">Search by name, phone number or UPI ID</div>
          </div>
        )}
      </div>
    </div>
  )
}
