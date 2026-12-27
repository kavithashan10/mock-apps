import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Logo } from './ui'

const seen = () => {
  try {
    return sessionStorage.getItem('gpay.splash') === '1'
  } catch {
    return false
  }
}

export default function Splash() {
  const [show, setShow] = useState(() => !seen())

  useEffect(() => {
    if (!show) return
    const t = setTimeout(() => {
      setShow(false)
      try {
        sessionStorage.setItem('gpay.splash', '1')
      } catch {
        // ignore
      }
    }, 1400)
    return () => clearTimeout(t)
  }, [show])

  return (
    <AnimatePresence>
      {show && (
        <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="fixed inset-0 z-50 grid place-items-center bg-page">
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4 }}>
            <Logo size={64} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
