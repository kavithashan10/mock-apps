import { Icon, Page } from '../components/ui'

// Placeholder for the project's own features. Replace this page (or add routes in App.jsx)
// as the project's additions are designed.
export default function Lab() {
  return (
    <Page className="max-w-[760px] pt-4">
      <div className="flex flex-col items-center rounded-[28px] border-2 border-dashed border-line px-10 py-16 text-center">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-tile text-tile-ink">
          <Icon name="auto_awesome" size={40} />
        </div>
        <h1 className="mt-6 text-3xl font-normal">Project features</h1>
        <p className="mt-3 max-w-md text-ink-2">
          This is where your project's own features will go. Bills, recharges and loans point here for now, because the prototype doesn't build them.
        </p>
      </div>
    </Page>
  )
}
