import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { user } from '../data/mock'
import { useApp } from '../state/AppState'
import { Avatar, Icon } from './ui'

export default function TopBar() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const onPeople = pathname === '/people'
  const { setQrOpen } = useApp()

  return (
    <header className="sticky top-0 z-20 bg-page/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1120px] 2xl:max-w-[1360px] items-center gap-4 px-8 py-4">
        <label className="flex h-14 flex-1 items-center gap-4 rounded-full bg-surface-2 px-5 focus-within:ring-2 focus-within:ring-accent/60">
          <Icon name="search" className="text-ink-2" />
          <input
            className="flex-1 bg-transparent text-[17px] text-ink outline-none"
            placeholder="Pay anyone on UPI"
            value={onPeople ? params.get('q') || '' : ''}
            onChange={(e) => navigate(`/people?q=${encodeURIComponent(e.target.value)}`, { replace: onPeople })}
          />
        </label>
        <button
          onClick={() => navigate('/scan')}
          className="flex h-14 items-center gap-2 rounded-full bg-tile px-6 text-[15px] font-medium text-tile-ink hover:brightness-125"
        >
          <Icon name="qr_code_scanner" />
          Scan QR
        </button>
        <button onClick={() => setQrOpen(true)} title="Your QR code" className="grid h-12 w-12 place-items-center rounded-full text-ink-2 hover:bg-surface-2">
          <Icon name="qr_code_2" />
        </button>
        <button onClick={() => navigate('/you')} className="rounded-full hover:ring-4 hover:ring-white/10">
          <Avatar person={user} size={44} />
        </button>
      </div>
    </header>
  )
}
