import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { RequireAuth } from '@/components/auth/RequireAuth'
import { CreatorShell } from '@/layouts/CreatorShell'
import { WorldWorkspace } from '@/layouts/WorldWorkspace'
import { MyWorldsPage } from '@/pages/worlds'
import { ExplorePage } from '@/pages/explore'
import { ObservatoryPage } from '@/pages/observatory'
import { WorldCreatePage } from '@/pages/world-create'
import { WorldCharactersPage } from '@/pages/world-characters'
import { CharacterProfilePage } from '@/pages/character-profile'
import { WorldAtlasPage } from '@/pages/world-atlas'
import { WorldEventsPage } from '@/pages/world-events'
import { WorldTimelinePage } from '@/pages/world-timeline'
import { ChapterReaderPage } from '@/pages/chapter-reader'
import { WorldSettingsPage } from '@/pages/world-settings'
import { NotFoundPage } from '@/pages/not-found'
import { ChatPage } from '@/pages/chat'
import { LoginPage } from '@/pages/login'
import { RegisterPage } from '@/pages/register'
import { useAuthStore } from '@/stores/useAuthStore'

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
          <Route path="worlds/:worldId/timeline" element={<WorldTimelinePage />} />
          <Route path="worlds/:worldId/chronicles" element={<ChapterReaderPage />} />
          <Route path="worlds/:worldId/chronicles/:chapterId" element={<ChapterReaderPage />} />
          <Route element={<CreatorShell />}>
            <Route path="/" element={<Navigate to="/worlds" replace />} />
            <Route path="worlds" element={<MyWorldsPage />} />
            <Route path="worlds/new" element={<WorldCreatePage />} />
            <Route path="worlds/:worldId" element={<WorldWorkspace />}>
              <Route index element={<ObservatoryPage />} />
              <Route path="characters" element={<WorldCharactersPage />} />
              <Route path="characters/:characterId" element={<CharacterProfilePage />} />
              <Route path="atlas" element={<WorldAtlasPage />} />
              <Route path="events" element={<WorldEventsPage />} />
              <Route path="settings" element={<WorldSettingsPage />} />
            </Route>
            <Route path="explore" element={<ExplorePage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
