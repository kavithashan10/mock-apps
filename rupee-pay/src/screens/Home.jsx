import { useNavigate } from 'react-router-dom'
import { FriendsArt, HomeHero } from '../components/Illustrations'
import { Avatar, Icon, IconTile, LinkButton, ListRow, Page, PillButton, Section } from '../components/ui'
import { bills, contacts, credit, findPerson, offers, quickActions } from '../data/mock'
import { useApp } from '../state/AppState'

export default function Home() {
  const navigate = useNavigate()
  const { linkedBank, bank, setBankPickerOpen, setBalanceOpen, transactions } = useApp()

  // Recent people first, then the rest of the contacts
  const recent = [...new Set(transactions.map((t) => t.personId))].map(findPerson).filter((p) => p && !p.merchant)
  const peopleRow = [...recent, ...contacts.filter((c) => !recent.includes(c))].slice(0, 8)

  return (
    <>
      <div className="relative h-[260px] overflow-hidden">
        <HomeHero />
        <div className="relative z-10 flex h-full flex-col items-center pt-8 text-center">
          {linkedBank ? (
            <>
              <div className="text-[34px] text-ink">You're all set</div>
              <div className="mt-2 text-lg text-ink">
                {bank.name} ••{bank.last4} is linked
              </div>
              <PillButton className="mt-6 px-8" onClick={() => setBalanceOpen(true)}>
                Check balance
              </PillButton>
            </>
          ) : (
            <>
              <div className="text-[34px] text-ink">Finish your setup</div>
              <div className="mt-2 text-lg text-ink">Send & receive money securely</div>
              <PillButton className="mt-6 px-8" onClick={() => setBankPickerOpen(true)}>
                Add bank account
              </PillButton>
            </>
          )}
        </div>
      </div>

      <Page>
        <div className="mt-8 grid grid-cols-4 gap-4">
          {quickActions.map((a) => (
            <IconTile key={a.label} shape="square" icon={a.icon} label={a.label} onClick={() => navigate(a.to)} />
          ))}
        </div>

        <Section title="Send money" action={<LinkButton icon="chevron_right" onClick={() => navigate('/people')}>See all</LinkButton>}>
          {peopleRow.length ? (
            <div className="grid grid-cols-8 gap-2">
              {peopleRow.map((p) => (
                <button key={p.id} onClick={() => navigate(`/people/${p.id}`)} className="flex flex-col items-center gap-2 rounded-2xl py-2 hover:bg-surface">
                  <Avatar person={p} size={56} />
                  <span className="w-full truncate px-1 text-sm">{p.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <FriendsArt />
              <div>
                <div className="text-lg">People you pay will show up here</div>
                <LinkButton onClick={() => navigate('/people')}>Pay someone</LinkButton>
              </div>
            </div>
          )}
        </Section>

        <Section title="Bills & recharges" action={<LinkButton icon="chevron_right" onClick={() => navigate('/lab')}>Manage</LinkButton>}>
          <div className="grid grid-cols-8 gap-2">
            {bills.map((b) => (
              <IconTile key={b.label} icon={b.icon} label={b.label} onClick={() => navigate('/lab')} />
            ))}
          </div>
        </Section>

        <div className="grid grid-cols-2 gap-10">
          <Section title="Credit cards & loans">
            <div className="grid grid-cols-4 gap-2">
              {credit.map((b) => (
                <IconTile key={b.label} icon={b.icon} label={b.label} onClick={() => navigate('/money')} />
              ))}
            </div>
          </Section>
          <Section title="Offers & rewards">
            <div className="grid grid-cols-4 gap-2">
              {offers.map((o) => (
                <IconTile key={o.label} icon={o.icon} label={o.label} bg={o.bg} ink={o.ink} onClick={() => navigate(o.to || '/you')} />
              ))}
            </div>
          </Section>
        </div>

        <Section title="Manage your money">
          <div className="grid grid-cols-2 gap-4">
            <ListRow icon="history" title="See transaction history" chevron onClick={() => navigate('/history')} />
            <ListRow icon="account_balance" title="Check bank balance" chevron onClick={() => setBalanceOpen(true)} />
          </div>
        </Section>

        <div className="mt-12 flex items-center justify-center gap-2 text-sm text-ink-3">
          <Icon name="verified_user" size={18} />
          Showing businesses based on your location · Prototype build
        </div>
      </Page>
    </>
  )
}
