import { motion } from 'framer-motion'
import { useState } from 'react'
import { FakeQr } from '../components/Overlays'
import { Avatar, Icon, Page, PillButton } from '../components/ui'
import { merchants } from '../data/mock'
import { useApp } from '../state/AppState'

export default function ScanQR() {
  const { openPay, setQrOpen } = useApp()
  const [scanning, setScanning] = useState(null)

  const scan = (m) => {
    setScanning(m)
    setTimeout(() => {
      setScanning(null)
      openPay({ personId: m.id })
    }, 1400)
  }

  return (
    <Page className="pt-2">
      <div className="grid grid-cols-[1fr_380px] gap-8">
        <div className="relative grid h-[520px] 2xl:h-[680px] place-items-center overflow-hidden rounded-[28px] bg-black">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#2a2b2d_0%,#000_70%)]" />
          <div className="relative h-72 w-72">
            {scanning && (
              <div className="absolute inset-6 grid place-items-center opacity-80">
                <FakeQr seed={scanning.upi} size={240} />
              </div>
            )}
            {['left-0 top-0 border-l-4 border-t-4 rounded-tl-3xl', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-3xl', 'left-0 bottom-0 border-l-4 border-b-4 rounded-bl-3xl', 'right-0 bottom-0 border-r-4 border-b-4 rounded-br-3xl'].map((c) => (
              <span key={c} className={`absolute h-14 w-14 border-white ${c}`} />
            ))}
            <motion.div
              className="absolute left-4 right-4 h-0.5 bg-accent shadow-[0_0_16px_4px_rgba(168,199,250,0.6)]"
              animate={{ top: ['8%', '92%', '8%'] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
          <div className="absolute bottom-8 left-0 right-0 text-center">
            <div className="text-lg text-white">{scanning ? `Scanning ${scanning.name}…` : 'Scan any QR code'}</div>
            <div className="mt-1 text-sm text-white/60">Camera preview is simulated in this prototype</div>
          </div>
          <div className="absolute right-5 top-5 flex gap-2">
            <button className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
              <Icon name="flashlight_on" />
            </button>
            <button className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
              <Icon name="image" />
            </button>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="text-2xl">Demo QR codes</div>
          <div className="mt-1 text-sm text-ink-2">Pick one to simulate a scan</div>
          <div className="mt-4 flex flex-col gap-2">
            {merchants.map((m) => (
              <button key={m.id} disabled={!!scanning} onClick={() => scan(m)} className="flex items-center gap-4 rounded-2xl bg-surface p-4 text-left hover:bg-surface-2 disabled:opacity-50">
                <Avatar person={m} size={44} />
                <div className="flex-1">
                  <div>{m.name}</div>
                  <div className="text-sm text-ink-3">{m.upi}</div>
                </div>
                <Icon name="qr_code_2" className="text-ink-2" />
              </button>
            ))}
          </div>
          <PillButton variant="tonal" icon="qr_code_2" className="mt-auto" onClick={() => setQrOpen(true)}>
            Show my QR code
          </PillButton>
        </div>
      </div>
    </Page>
  )
}
