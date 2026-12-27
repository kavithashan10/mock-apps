import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { banks, findPerson, user } from '../data/mock'
import { fullDate, inr } from '../lib/format'
import { useApp } from '../state/AppState'
import { Avatar, Icon, Modal, PillButton } from './ui'

export function BankLogo({ bank, size = 40 }) {
  const letters = bank.name
    .split(' ')
    .filter((w) => w[0] === w[0].toUpperCase() && w !== 'of')
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
  return (
    <div className="grid shrink-0 place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: bank.color, fontSize: size * 0.3 }}>
      {letters}
    </div>
  )
}

/* Deterministic QR-looking pattern. Not a real, scannable QR code. */
export function FakeQr({ seed = 'x', size = 220 }) {
  const n = 25
  let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32)
  const finder = (r, c) => {
    const inBox = (r0, c0) => r >= r0 && r < r0 + 7 && c >= c0 && c < c0 + 7
    return inBox(0, 0) || inBox(0, n - 7) || inBox(n - 7, 0)
  }
  const cells = []
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) if (!finder(r, c) && rnd() > 0.52) cells.push(<rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" />)
  const Finder = ({ x, y }) => (
    <g transform={`translate(${x} ${y})`}>
      <rect width="7" height="7" rx="1.5" />
      <rect x="1" y="1" width="5" height="5" rx="1" fill="#fff" />
      <rect x="2" y="2" width="3" height="3" rx="0.6" />
    </g>
  )
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} width={size} height={size} className="rounded-2xl bg-white" fill="#202124">
      {cells}
      <Finder x={0} y={0} />
      <Finder x={n - 7} y={0} />
      <Finder x={0} y={n - 7} />
      <rect x={n / 2 - 2.5} y={n / 2 - 2.5} width="5" height="5" rx="2.5" fill="#fff" />
      <circle cx={n / 2} cy={n / 2} r="1.8" fill="#1a73e8" />
    </svg>
  )
}

export function PinPad({ bank, lines, onDone, onCancel, length = 6 }) {
  const [pin, setPin] = useState('')
  const [show, setShow] = useState(false)

  const press = (k) => {
    if (k === 'del') setPin((p) => p.slice(0, -1))
    else if (k === 'ok') pin.length === length && onDone()
    else setPin((p) => (p.length < length ? p + k : p))
  }

  // Keep keystrokes from reaching the amount field behind the pad
  useEffect(() => {
    document.activeElement?.blur()
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      const map = { Backspace: 'del', Enter: 'ok' }
      if (/^\d$/.test(e.key) || map[e.key]) {
        e.preventDefault()
        press(map[e.key] || e.key)
      } else if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok']

  return (
    <div className="w-[420px] overflow-hidden rounded-[28px] bg-white font-[Roboto] text-[#202124] shadow-2xl">
      <div className="flex items-center justify-between bg-[#f1f3f4] px-6 py-4">
        <div className="flex items-center gap-3">
          <button onClick={onCancel} className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/5">
            <Icon name="close" size={20} />
          </button>
          <div>
            <div className="text-sm font-medium">{bank.name}</div>
            <div className="text-xs text-[#5f6368]">XXXX{bank.last4}</div>
          </div>
        </div>
        <div className="text-lg font-black italic tracking-tight">
          <span className="text-[#5f6368]">UP</span>
          <span className="text-[#e37400]">I</span>
          <span className="text-[#188038]">▸</span>
        </div>
      </div>

      <div className="space-y-1 px-6 pt-4 text-sm">
        {lines.map(([k, v]) => (
          <div key={k} className="flex justify-between">
            <span className="text-[#5f6368]">{k}</span>
            <span className="font-medium">{v}</span>
          </div>
        ))}
      </div>

      <div className="px-6 py-6 text-center">
        <div className="text-xs font-medium tracking-[0.12em] text-[#5f6368]">ENTER {length}-DIGIT UPI PIN</div>
        <div className="mt-5 flex items-end justify-center gap-4">
          {Array.from({ length }, (_, i) => (
            <div key={i} className={`grid h-8 w-7 place-items-center border-b-2 text-xl ${i < pin.length ? 'border-[#1a73e8]' : 'border-[#9aa0a6]'}`}>
              {i < pin.length ? (show ? pin[i] : '●') : ''}
            </div>
          ))}
          <button onClick={() => setShow((s) => !s)} className="ml-2 flex items-center gap-1 text-xs font-medium text-[#1a73e8]">
            <Icon name={show ? 'visibility_off' : 'visibility'} size={18} />
            {show ? 'HIDE' : 'SHOW'}
          </button>
        </div>
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-[#fef7e0] p-3 text-left text-xs leading-5 text-[#5f6368]">
          <Icon name="info" size={18} className="text-[#e37400]" />
          Demo mode. Type any {length} digits. Your keyboard works too.
        </div>
      </div>

      <div className="grid grid-cols-3 gap-px bg-[#e8eaed]">
        {keys.map((k) => (
          <button
            key={k}
            onClick={() => press(k)}
            className={`grid h-16 place-items-center bg-[#f8f9fa] text-2xl hover:bg-[#eceff1] active:bg-[#dadce0] ${k === 'ok' && pin.length < length ? 'opacity-40' : ''}`}
          >
            {k === 'del' ? (
              <Icon name="backspace" size={26} className="text-[#1a73e8]" />
            ) : k === 'ok' ? (
              <span className="grid h-11 w-11 place-items-center rounded-full bg-[#1a73e8] text-white">
                <Icon name="check" size={26} />
              </span>
            ) : (
              k
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

function AmountStep({ person, amount, setAmount, note, setNote, onNext, onClose }) {
  const { bank, balance, setBankPickerOpen } = useApp()
  const value = parseFloat(amount) || 0
  const error = value > 100000 ? 'Amount exceeds ₹1,00,000 per transaction limit' : value > balance ? 'Not enough balance in this account' : ''
  const ready = value > 0 && !error

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-8 py-5">
        <button onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-2">
          <Icon name="close" />
        </button>
        <button className="grid h-11 w-11 place-items-center rounded-full hover:bg-surface-2">
          <Icon name="more_vert" />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center pb-10">
        <Avatar person={person} size={72} />
        <div className="mt-4 text-xl">Paying {person.name}</div>
        {!person.merchant && <div className="mt-1 text-sm text-ink-2">Banking name: {person.name.toUpperCase()}</div>}
        <div className="mt-1 text-sm text-ink-3">{person.upi}</div>

        <div className="mt-10 flex items-baseline justify-center text-ink">
          <span className="text-5xl font-light">₹</span>
          <input
            autoFocus
            inputMode="decimal"
            value={amount}
            placeholder="0"
            onChange={(e) => /^\d{0,6}(\.\d{0,2})?$/.test(e.target.value) && setAmount(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ready && onNext()}
            className="bg-transparent text-center text-7xl font-light outline-none placeholder:text-ink-3"
            style={{ width: `${Math.max(1, amount.length) + 0.4}ch` }}
          />
        </div>
        <div className="mt-2 h-5 text-sm text-danger">{error}</div>

        <input
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 50))}
          onKeyDown={(e) => e.key === 'Enter' && ready && onNext()}
          placeholder="Add note"
          className="mt-4 w-72 rounded-full bg-surface-2 px-5 py-3 text-center text-[15px] text-ink outline-none focus:ring-2 focus:ring-accent/60"
        />
      </div>

      <div className="mx-auto mb-10 w-full max-w-[560px] rounded-[28px] bg-surface p-5">
        <div className="mb-1 px-2 text-sm text-ink-2">Pay with</div>
        <button onClick={() => setBankPickerOpen(true)} className="flex w-full items-center gap-4 rounded-2xl p-2 text-left hover:bg-surface-2">
          <BankLogo bank={bank} />
          <div className="flex-1">
            <div className="text-base">{bank.name} ••{bank.last4}</div>
            <div className="text-sm text-ink-3">Savings account</div>
          </div>
          <Icon name="expand_more" className="text-ink-2" />
        </button>
        <PillButton disabled={!ready} onClick={onNext} className="mt-4 w-full py-4 text-base">
          Pay {value ? inr(value) : ''}
        </PillButton>
      </div>
    </div>
  )
}

function Success({ tx, person, onDone }) {
  const { bank } = useApp()
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-full flex-col items-center justify-center bg-gpay-blue text-white">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className="grid h-36 w-36 place-items-center rounded-full bg-white"
      >
        <svg width="72" height="72" viewBox="0 0 24 24">
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke="#1a73e8"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.3, duration: 0.45 }}
          />
        </svg>
      </motion.div>
      <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="mt-10 text-center">
        <div className="text-6xl font-light">{inr(tx.amount)}</div>
        <div className="mt-4 text-xl">Paid to {person.name}</div>
        <div className="mt-1 text-white/75">{person.upi}</div>
        <div className="mt-6 text-sm text-white/75">{fullDate(tx.date)}</div>
        <div className="mx-auto mt-8 w-[420px] rounded-3xl bg-white/12 p-5 text-left text-sm" style={{ background: 'rgba(255,255,255,0.12)' }}>
          <div className="flex justify-between py-1">
            <span className="text-white/75">UPI transaction ID</span>
            <span>{tx.id}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-white/75">From</span>
            <span>
              {bank.name} ••{bank.last4}
            </span>
          </div>
          {tx.note && (
            <div className="flex justify-between py-1">
              <span className="text-white/75">Note</span>
              <span>{tx.note}</span>
            </div>
          )}
        </div>
        <div className="mt-10 flex justify-center gap-3">
          <button className="flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 font-medium hover:bg-white/10">
            <Icon name="share" size={20} />
            Share screenshot
          </button>
          <button onClick={onDone} className="rounded-full bg-white px-10 py-3 font-medium text-gpay-blue hover:bg-white/90">
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

function PayFlowInner({ target }) {
  const { closePay, pay, bank } = useApp()
  const person = findPerson(target.personId)
  const [step, setStep] = useState('amount')
  const [amount, setAmount] = useState(target.amount ? String(target.amount) : '')
  const [note, setNote] = useState(target.note || '')
  const [tx, setTx] = useState(null)

  useEffect(() => {
    if (step !== 'processing') return
    const t = setTimeout(() => {
      setTx(pay({ personId: person.id, amount: parseFloat(amount), note, requestId: target.requestId }))
      setStep('success')
    }, 1500)
    return () => clearTimeout(t)
  }, [step])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-30 bg-page">
      {(step === 'amount' || step === 'pin') && (
        <AmountStep person={person} amount={amount} setAmount={setAmount} note={note} setNote={setNote} onNext={() => setStep('pin')} onClose={closePay} />
      )}
      {step === 'pin' && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/70">
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            <PinPad
              bank={bank}
              lines={[
                ['To', person.name],
                ['Sending', inr(parseFloat(amount))],
              ]}
              onDone={() => setStep('processing')}
              onCancel={() => setStep('amount')}
            />
          </motion.div>
        </div>
      )}
      {step === 'processing' && (
        <div className="flex h-full flex-col items-center justify-center gap-6">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-surface-2 border-t-accent" />
          <div className="text-lg text-ink-2">Processing payment…</div>
          <div className="text-sm text-ink-3">Paying {inr(parseFloat(amount))} to {person.name}</div>
        </div>
      )}
      {step === 'success' && tx && <Success tx={tx} person={person} onDone={closePay} />}
    </motion.div>
  )
}

export function PayFlow() {
  const { payTarget } = useApp()
  return payTarget ? <PayFlowInner key={JSON.stringify(payTarget)} target={payTarget} /> : null
}

export function BalanceModal() {
  const { balanceOpen, setBalanceOpen, bank, balance } = useApp()
  const [step, setStep] = useState('pin')
  useEffect(() => {
    setStep('pin')
  }, [balanceOpen])
  if (!balanceOpen) return null
  const close = () => setBalanceOpen(false)

  return step === 'pin' ? (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/70">
      <PinPad bank={bank} lines={[['Checking balance', `${bank.name}`]]} onDone={() => setStep('show')} onCancel={close} />
    </div>
  ) : (
    <Modal onClose={close} width={420}>
      <div className="flex flex-col items-center p-8 text-center">
        <BankLogo bank={bank} size={56} />
        <div className="mt-4 text-ink-2">
          {bank.name} ••{bank.last4}
        </div>
        <div className="mt-6 text-sm text-ink-3">Available balance</div>
        <div className="mt-1 text-5xl font-light text-ink">{inr(balance)}</div>
        <PillButton onClick={close} className="mt-8 w-full">
          Done
        </PillButton>
      </div>
    </Modal>
  )
}

export function BankPicker() {
  const { bankPickerOpen, setBankPickerOpen, setLinkedBank, linkedBank } = useApp()
  if (!bankPickerOpen) return null
  const close = () => setBankPickerOpen(false)
  return (
    <Modal onClose={close} width={460}>
      <div className="p-6">
        <div className="mb-1 text-2xl">{linkedBank ? 'Choose account' : 'Add bank account'}</div>
        <div className="mb-4 text-sm text-ink-2">Demo banks. Pick one to link it to {user.phone}.</div>
        {banks.map((b) => (
          <button
            key={b.id}
            onClick={() => {
              setLinkedBank(b.id)
              close()
            }}
            className="flex w-full items-center gap-4 rounded-2xl p-3 text-left hover:bg-surface-2"
          >
            <BankLogo bank={b} />
            <div className="flex-1">
              <div>{b.name}</div>
              <div className="text-sm text-ink-3">Savings ••{b.last4}</div>
            </div>
            {linkedBank === b.id && <Icon name="check_circle" fill className="text-accent" />}
          </button>
        ))}
      </div>
    </Modal>
  )
}

export function QrModal() {
  const { qrOpen, setQrOpen } = useApp()
  const [copied, setCopied] = useState(false)
  if (!qrOpen) return null
  const copy = () => {
    navigator.clipboard?.writeText(user.upi).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <Modal onClose={() => setQrOpen(false)} width={420}>
      <div className="flex flex-col items-center p-8 text-center">
        <Avatar person={user} size={56} />
        <div className="mt-3 text-xl">{user.name}</div>
        <div className="mb-6 mt-1 text-sm text-ink-2">UPI ID: {user.upi}</div>
        <div className="rounded-3xl bg-white p-3">
          <FakeQr seed={user.upi} size={240} />
        </div>
        <div className="mt-5 text-sm text-ink-2">Scan to pay with any UPI app</div>
        <div className="mt-6 flex gap-3">
          <PillButton variant="tonal" icon={copied ? 'check' : 'content_copy'} onClick={copy}>
            {copied ? 'Copied' : 'Copy UPI ID'}
          </PillButton>
          <PillButton icon="share">Share QR</PillButton>
        </div>
      </div>
    </Modal>
  )
}

export function Overlays() {
  return (
    <AnimatePresence>
      <PayFlow key="pay" />
      <BalanceModal key="bal" />
      <BankPicker key="bank" />
      <QrModal key="qr" />
    </AnimatePresence>
  )
}
