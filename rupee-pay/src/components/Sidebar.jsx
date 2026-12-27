import { NavLink } from 'react-router-dom'
import { user } from '../data/mock'
import { Avatar, Icon, Logo } from './ui'

const main = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/money', label: 'Money', icon: 'currency_rupee_circle' },
  { to: '/you', label: 'You', avatar: true },
]

const more = [
  { to: '/people', label: 'People', icon: 'group' },
  { to: '/history', label: 'Transaction history', icon: 'history' },
  { to: '/scan', label: 'Scan QR', icon: 'qr_code_scanner' },
  { to: '/invite', label: 'Invite friends', icon: 'redeem' },
]

function Item({ to, label, icon, avatar, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex h-12 items-center gap-4 rounded-full px-5 text-[15px] transition ${
          isActive ? 'bg-nav font-medium text-white' : 'text-ink-2 hover:bg-surface-2'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {avatar ? <Avatar person={user} size={26} /> : <Icon name={icon} fill={isActive} size={24} />}
          {label}
        </>
      )}
    </NavLink>
  )
}

export default function Sidebar() {
  return (
    <aside className="flex h-full w-[264px] shrink-0 flex-col bg-surface px-3 py-5">
      <div className="mb-6 px-5">
        <Logo size={26} />
      </div>
      <nav className="flex flex-col gap-1">
        {main.map((i) => (
          <Item key={i.to} {...i} />
        ))}
      </nav>
      <div className="mx-5 my-4 h-px bg-line/60" />
      <nav className="flex flex-col gap-1">
        {more.map((i) => (
          <Item key={i.to} {...i} />
        ))}
      </nav>
      <div className="mx-5 my-4 h-px bg-line/60" />
      <nav className="flex flex-col gap-1">
        <Item to="/lab" label="Project features" icon="auto_awesome" />
      </nav>
      <div className="mt-auto px-5 text-xs leading-5 text-ink-3">
        <span className="rounded-full border border-line px-2 py-0.5">Prototype</span>
        <p className="mt-2">Demo only. No real money moves.</p>
      </div>
    </aside>
  )
}
