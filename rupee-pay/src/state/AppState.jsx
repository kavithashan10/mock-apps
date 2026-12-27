import { createContext, useContext, useEffect, useState } from 'react'
import { banks, seedRequests, seedTransactions } from '../data/mock'
import { txnId } from '../lib/format'

const AppCtx = createContext(null)

const load = (key, fallback) => {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}

const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // storage unavailable: state just won't persist
  }
}

export function AppProvider({ children }) {
  const [transactions, setTransactions] = useState(() => load('gpay.tx', seedTransactions))
  const [requests, setRequests] = useState(() => load('gpay.req', seedRequests))
  const [messages, setMessages] = useState(() => load('gpay.msg', {}))
  const [linkedBank, setLinkedBank] = useState(() => load('gpay.bank', null))
  const [balances, setBalances] = useState(() =>
    load('gpay.bal', Object.fromEntries(banks.map((b) => [b.id, b.balance]))),
  )

  // Overlays opened from anywhere in the app
  const [payTarget, setPayTarget] = useState(null)
  const [balanceOpen, setBalanceOpen] = useState(false)
  const [bankPickerOpen, setBankPickerOpen] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)

  useEffect(() => {
    save('gpay.tx', transactions)
    save('gpay.req', requests)
    save('gpay.msg', messages)
    save('gpay.bank', linkedBank)
    save('gpay.bal', balances)
  }, [transactions, requests, messages, linkedBank, balances])

  const bank = banks.find((b) => b.id === (linkedBank || 'sbi'))

  const pay = ({ personId, amount, note, requestId }) => {
    const tx = {
      id: txnId(),
      personId,
      amount,
      direction: 'paid',
      note: note || '',
      date: new Date().toISOString(),
      bankId: bank.id,
    }
    setTransactions((t) => [tx, ...t])
    setBalances((b) => ({ ...b, [bank.id]: +(b[bank.id] - amount).toFixed(2) }))
    if (requestId) setRequests((r) => r.filter((x) => x.id !== requestId))
    return tx
  }

  const declineRequest = (id) => setRequests((r) => r.filter((x) => x.id !== id))

  const sendMessage = (personId, text) =>
    setMessages((m) => ({
      ...m,
      [personId]: [...(m[personId] || []), { id: txnId(), text, date: new Date().toISOString() }],
    }))

  const requestMoney = (personId, amount, note) =>
    setMessages((m) => ({
      ...m,
      [personId]: [
        ...(m[personId] || []),
        { id: txnId(), request: true, amount, note, date: new Date().toISOString() },
      ],
    }))

  const resetDemo = () => {
    setTransactions(seedTransactions)
    setRequests(seedRequests)
    setMessages({})
    setLinkedBank(null)
    setBalances(Object.fromEntries(banks.map((b) => [b.id, b.balance])))
  }

  const value = {
    transactions,
    requests,
    messages,
    linkedBank,
    setLinkedBank,
    bank,
    balance: balances[bank.id],
    pay,
    declineRequest,
    sendMessage,
    requestMoney,
    resetDemo,
    payTarget,
    openPay: setPayTarget,
    closePay: () => setPayTarget(null),
    balanceOpen,
    setBalanceOpen,
    bankPickerOpen,
    setBankPickerOpen,
    qrOpen,
    setQrOpen,
  }

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export const useApp = () => useContext(AppCtx)
