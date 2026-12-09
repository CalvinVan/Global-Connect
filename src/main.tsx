
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { applyTheme, getInitialTheme } from './theme.ts'
import LandingPage from './LandingPage.tsx'
import MessagePage from './pages/MessagePage.tsx'
import ConnectionsPage from './pages/ConnectionsPage.tsx'
import SearchPage from './pages/SearchPage.tsx'
import ApplicationsPage from './pages/ApplicationsPage.tsx'
import ProfilePage, { ProfileEditPage } from './pages/ProfilePage.tsx'
import PersonProfilePage from './pages/PersonProfilePage.tsx'
import SettingsPage from './pages/SettingsPage.tsx'
import LoginPage from './pages/LoginPage.tsx'

import { createBrowserRouter, RouterProvider } from 'react-router'


applyTheme(getInitialTheme())

const router = createBrowserRouter(
  [
    { path: '/', element: <LoginPage /> },
    { path: '/landing', element: <LandingPage /> },
    { path: '/connections', element: <ConnectionsPage /> },
    { path: '/messages', element: <MessagePage /> },
    { path: '/search', element: <SearchPage /> },
    { path: '/profile', element: <ProfilePage /> },
    { path: '/settings', element: <SettingsPage /> },
  ],
  { basename: import.meta.env.BASE_URL },
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter  basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/connections" element={<ConnectionsPage />} />
        <Route path="/messages" element={<MessagePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/edit" element={<ProfileEditPage />} />
        <Route path="/people/:slug" element={<PersonProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
