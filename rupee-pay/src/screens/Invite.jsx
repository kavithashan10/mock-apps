import { useState } from 'react'
import { FriendsArt } from '../components/Illustrations'
import { Icon, Page, PillButton } from '../components/ui'

const CODE = 'GP7K2Q'

export default function Invite() {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(CODE).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Page className="max-w-[760px] pt-4">
      <div className="flex flex-col items-center rounded-[28px] bg-surface px-10 py-12 text-center">
        <FriendsArt size={160} />
        <h1 className="mt-8 text-4xl font-normal">Invite friends, get ₹21</h1>
        <p className="mt-3 max-w-md text-lg text-ink-2">
          When a friend makes their first payment with your code, you both get a reward.
        </p>
        <div className="mt-10 text-sm text-ink-3">Your invite code</div>
        <div className="mt-2 rounded-2xl border border-dashed border-line px-10 py-4 text-5xl font-light tracking-[0.2em]">{CODE}</div>
        <div className="mt-10 flex gap-3">
          <PillButton icon="share">Share</PillButton>
          <button className="inline-flex items-center gap-2 rounded-full bg-[#1e8e3e] px-6 py-3 text-[15px] font-medium text-white hover:brightness-110">
            <Icon name="chat" size={20} />
            WhatsApp
          </button>
          <PillButton variant="outline" icon={copied ? 'check' : 'content_copy'} onClick={copy}>
            {copied ? 'Copied' : 'Copy code'}
          </PillButton>
        </div>
      </div>
    </Page>
  )
}
