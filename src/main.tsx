
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { applyTheme, getInitialTheme } from './theme.ts'
import LandingPage from './LandingPage.tsx'
import MessagePage from './pages/MessagePage.tsx'
import ConnectionsPage from './pages/ConnectionsPage.tsx'
import SearchPage from './pages/SearchPage.tsx'
import ProfilePage from './pages/ProfilePage.tsx'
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
    <RouterProvider router={router} />
  </StrictMode>,
)
