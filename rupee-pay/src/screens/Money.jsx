import { useNavigate } from 'react-router-dom'
import { MoneyHero } from '../components/Illustrations'
import { BankLogo } from '../components/Overlays'
import { Icon, LinkButton, Page, Section } from '../components/ui'
import { useApp } from '../state/AppState'

function Row({ iconNode, title, subtitle, action, onClick }) {
  return (
    <div className="flex items-center gap-5 rounded-2xl px-4 py-4 hover:bg-surface">
      {iconNode}
      <div className="flex-1">
        <div className="text-lg text-ink">{title}</div>
        <div className="text-[15px] text-ink-2">{subtitle}</div>
      </div>
      <LinkButton onClick={onClick}>{action}</LinkButton>
    </div>
  )
}

const CreditCard = ({ icon, iconColor, title, text }) => (
  <div className="flex flex-col rounded-3xl bg-surface p-7">
    <div className="grid h-14 w-14 place-items-center rounded-full bg-surface-2" style={{ color: iconColor }}>
      <Icon name={icon} size={30} fill />
    </div>
    <div className="mt-5 text-xl text-ink">{title}</div>
    <div className="mt-2 text-[15px] leading-6 text-ink-2">{text}</div>
    <div className="-ml-3 mt-4">
      <LinkButton>Explore</LinkButton>
    </div>
  </div>
)

export default function Money() {
  const navigate = useNavigate()
  const { linkedBank, bank, setBankPickerOpen, setBalanceOpen } = useApp()

  return (
    <>
      <div className="relative h-[220px] overflow-hidden">
        <MoneyHero />
        <div className="relative z-10 mx-auto flex h-full max-w-[1120px] 2xl:max-w-[1360px] items-end px-8 pb-8">
          <h1 className="text-5xl font-normal text-ink">Money</h1>
        </div>
      </div>
      <Page>
        <div className="mt-6 grid grid-cols-2 gap-4">
          <Row
            iconNode={
              linkedBank ? (
                <BankLogo bank={bank} size={52} />
              ) : (
                <div className="grid h-[52px] w-[52px] place-items-center rounded-full bg-surface-2 text-[#4c8df6]">
                  <Icon name="account_balance" size={30} fill />
                </div>
              )
            }
            title={linkedBank ? `${bank.name} ••${bank.last4}` : 'Check balance easily'}
            subtitle={linkedBank ? 'Savings account · Primary' : 'Just add bank account'}
            action={linkedBank ? 'Check' : 'Add'}
            onClick={() => (linkedBank ? setBalanceOpen(true) : setBankPickerOpen(true))}
          />
          <Row
            iconNode={
              <div className="grid h-[52px] w-[52px] place-items-center rounded-full bg-surface-2">
                <svg width="34" height="34" viewBox="0 0 36 36">
                  <path d="M6 24 A12 12 0 0 1 12 9" stroke="#ea4335" strokeWidth="5" fill="none" />
                  <path d="M12 9 A12 12 0 0 1 24 9" stroke="#fbbc04" strokeWidth="5" fill="none" />
                  <path d="M24 9 A12 12 0 0 1 30 24" stroke="#34a853" strokeWidth="5" fill="none" />
                  <circle cx="18" cy="21" r="7" fill="#202124" stroke="#e3e3e3" strokeWidth="1.5" />
                  <path d="M18 21 L18 15" stroke="#e3e3e3" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            }
            title="CIBIL score"
            subtitle="Check for free, instantly"
            action="Check"
            onClick={() => navigate('/lab')}
          />
        </div>

        <Section title="Credit for you">
          <div className="grid grid-cols-3 gap-4">
            <CreditCard icon="credit_card" iconColor="#fbbc04" title="Flex by Prahari Pay" text="UPI credit card made simple" />
            <CreditCard icon="savings" iconColor="#f9ab00" title="Personal loan" text="Up to ₹40 lakh, instant approval" />
            <CreditCard icon="diamond" iconColor="#fdd663" title="Gold loan" text="Low interest against your gold" />
          </div>
        </Section>

        <Section title="Track your money">
          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => navigate('/history')} className="flex items-center gap-5 rounded-3xl bg-surface p-6 text-left hover:bg-surface-2">
              <Icon name="history" size={30} className="text-accent" />
              <div className="flex-1">
                <div className="text-lg">Transaction history</div>
                <div className="text-sm text-ink-2">All your UPI payments in one place</div>
              </div>
              <Icon name="chevron_right" className="text-ink-2" />
            </button>
            <button onClick={() => navigate('/lab')} className="flex items-center gap-5 rounded-3xl bg-surface p-6 text-left hover:bg-surface-2">
              <Icon name="pie_chart" size={30} className="text-accent" />
              <div className="flex-1">
                <div className="text-lg">Spending insights</div>
                <div className="text-sm text-ink-2">See where your money goes</div>
              </div>
              <Icon name="chevron_right" className="text-ink-2" />
            </button>
          </div>
        </Section>
      </Page>
    </>
  )
}
