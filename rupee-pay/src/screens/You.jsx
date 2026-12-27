import { useNavigate } from 'react-router-dom'
import { YouHero } from '../components/Illustrations'
import { Avatar, Icon, ListRow, Page } from '../components/ui'
import { user } from '../data/mock'
import { useApp } from '../state/AppState'

function Method({ icon, title, sub, done, onClick }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center rounded-2xl px-2 py-3 text-center hover:bg-surface-2">
      <div className={`relative grid h-[88px] w-[88px] place-items-center rounded-full ${done ? '' : 'border-2 border-dashed border-line'}`}>
        <div className="grid h-[68px] w-[68px] place-items-center rounded-full bg-tile text-tile-ink">
          <Icon name={icon} size={32} />
        </div>
        <span className={`absolute bottom-1 right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-surface ${done ? 'bg-success text-[#0b3d1d]' : 'bg-accent text-on-accent'}`}>
          <Icon name={done ? 'check' : 'add'} size={18} />
        </span>
      </div>
      <div className="mt-3 text-[17px] text-ink">{title}</div>
      <div className="text-sm text-ink-2">{sub}</div>
    </button>
  )
}

export default function You() {
  const navigate = useNavigate()
  const { linkedBank, setBankPickerOpen, setQrOpen, resetDemo } = useApp()

  return (
    <>
      <div className="relative h-[240px] overflow-hidden">
        <YouHero />
        <div className="relative z-10 mx-auto flex h-full max-w-[1120px] 2xl:max-w-[1360px] items-end justify-between px-8 pb-8">
          <div>
            <h1 className="text-5xl font-normal text-ink">{user.name}</h1>
            <div className="mt-3 text-lg text-ink">{user.phone}</div>
            <div className="text-sm text-ink-2">UPI ID: {user.upi}</div>
          </div>
          <button onClick={() => setQrOpen(true)} className="relative">
            <Avatar person={user} size={120} />
            <span className="absolute -bottom-1 -right-1 grid h-12 w-12 place-items-center rounded-full border-4 border-page bg-surface-2 text-ink">
              <Icon name="qr_code_2" size={26} />
            </span>
          </button>
        </div>
      </div>

      <Page>
        <div className="mt-6 grid grid-cols-2 gap-4">
          <button className="flex items-center gap-4 rounded-full bg-[#3d2f12] px-7 py-5 text-left hover:brightness-110">
            <Icon name="emoji_events" size={30} className="text-[#fdd663]" />
            <div>
              <div className="text-2xl text-[#fdd663]">₹0</div>
              <div className="text-[15px] text-[#fdd663]">Get rewards</div>
            </div>
          </button>
          <button onClick={() => navigate('/invite')} className="flex items-center gap-4 rounded-full bg-[#163a44] px-7 py-5 text-left hover:brightness-110">
            <Icon name="group" size={30} className="text-[#78d9ec]" />
            <div>
              <div className="text-2xl text-[#78d9ec]">Get ₹21</div>
              <div className="text-[15px] text-[#78d9ec]">Refer a friend</div>
            </div>
          </button>
        </div>

        <div className="mt-6 rounded-[28px] bg-surface p-6">
          <div className="flex items-center justify-between">
            <div className="text-xl text-ink">Set up payment methods {linkedBank ? 1 : 0}/3</div>
            <Icon name="chevron_right" className="text-accent" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4">
            <Method icon="account_balance" title="Send money" sub="Bank account" done={!!linkedBank} onClick={() => setBankPickerOpen(true)} />
            <Method icon="add_card" title="RuPay credit card" sub="Pay with UPI" onClick={() => navigate('/lab')} />
            <Method icon="bolt" title="UPI Lite" sub="Pay PIN-free" onClick={() => navigate('/lab')} />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-x-6">
          <div>
            <ListRow icon="credit_card" title="Pay with credit or debit cards" subtitle="Pay bills with your card" action="Add" onClick={() => navigate('/lab')} />
            <ListRow icon="qr_code_2" title="Your QR code" subtitle="Use to receive money from any UPI app" onClick={() => setQrOpen(true)} />
            <ListRow icon="volunteer_activism" title="Set up pocket money" subtitle="Help your family pay without a bank account" onClick={() => navigate('/lab')} />
            <ListRow icon="restart_alt" title="Reset demo data" subtitle="Restore the original contacts and history" onClick={resetDemo} />
          </div>
          <div>
            <ListRow icon="settings" title="Settings" />
            <ListRow icon="account_circle" title="Manage Prahari account" />
            <ListRow icon="help" title="Get help" />
            <ListRow icon="language" title="Language" subtitle="English" />
          </div>
        </div>
      </Page>
    </>
  )
}
