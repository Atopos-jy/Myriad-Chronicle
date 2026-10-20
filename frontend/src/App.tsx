import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { RequireAuth } from './components/auth/RequireAuth'
import { AppShell } from './layouts/AppShell'
import { ChatPage } from './pages/ChatPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { WorldDetailPage } from './pages/WorldDetailPage'
import { WorldsPage } from './pages/WorldsPage'
import { useAuthStore } from './stores/useAuthStore'

function App() {
  const bootstrap = useAuthStore((s) => s.bootstrap)

  // 刷新后用 /auth/me 恢复登录态；守卫会等 ready 才决定跳不跳转
  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<RequireAuth />}>
          <Route path="/" element={<AppShell />}>
            <Route index element={<Navigate to="/worlds" replace />} />
            <Route path="worlds" element={<WorldsPage />} />
            <Route path="worlds/:worldId" element={<WorldDetailPage />} />
            <Route path="chat" element={<ChatPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
