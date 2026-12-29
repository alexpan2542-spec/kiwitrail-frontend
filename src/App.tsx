import MapPage from './pages/MapPage'
import IconsPage from './pages/IconsPage'
import DetailTemplatePage from './pages/DetailTemplatePage'
import { lazy, Suspense } from 'react'
import AuthProvider from './auth/AuthProvider'
import MarksProvider from './marks/MarksProvider'

// TEMPORARY demo: loaded only when /3d-demo is opened (lazy), so MapLibre
// (~800 kB) is not in the map page's download
const Map3DDemoPage = lazy(() => import('./pages/Map3DDemoPage'))
import CountsProvider from './marks/CountsProvider'

// No router yet: /icons and /detail-template are design pages (for building
// the app), everything else is the map.
function App() {
  if (window.location.pathname === '/icons') {
    return <IconsPage />
  }
  if (window.location.pathname === '/detail-template') {
    return <DetailTemplatePage />
  }
  // TEMPORARY: the MapLibre 3D demo (delete when decided)
  if (window.location.pathname === '/3d-demo') {
    return (
      <Suspense fallback={<p style={{ padding: 24 }}>Loading the 3D demo…</p>}>
        <Map3DDemoPage />
      </Suspense>
    )
  }
  // AuthProvider: who is signed in, for every part of the map page.
  // CountsProvider: the public like counts (for everyone).
  // MarksProvider (inside both: it needs the user, and a like changes a
  // count): their likes, saves and completes.
  return (
    <AuthProvider>
      <CountsProvider>
        <MarksProvider>
          <MapPage />
        </MarksProvider>
      </CountsProvider>
    </AuthProvider>
  )
}

export default App
