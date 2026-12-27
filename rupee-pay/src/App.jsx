import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { Overlays } from './components/Overlays'
import Sidebar from './components/Sidebar'
import Splash from './components/Splash'
import TopBar from './components/TopBar'
import History from './screens/History'
import Home from './screens/Home'
import Invite from './screens/Invite'
import Lab from './screens/Lab'
import Money from './screens/Money'
import People from './screens/People'
import ScanQR from './screens/ScanQR'
import You from './screens/You'
import { AppProvider } from './state/AppState'

function Main() {
  const scroller = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => {
    scroller.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <main ref={scroller} className="h-full min-w-0 flex-1 overflow-y-auto">
      <TopBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/money" element={<Money />} />
        <Route path="/you" element={<You />} />
        <Route path="/people" element={<People />} />
        <Route path="/people/:id" element={<People />} />
        <Route path="/history" element={<History />} />
        <Route path="/scan" element={<ScanQR />} />
        <Route path="/invite" element={<Invite />} />
        <Route path="/lab" element={<Lab />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </main>
  )
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <Splash />
        <div className="flex h-full">
          <Sidebar />
          <Main />
        </div>
        <Overlays />
      </HashRouter>
    </AppProvider>
  )
}
