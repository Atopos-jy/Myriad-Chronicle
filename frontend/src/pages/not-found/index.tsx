import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'

import { CREATOR_EMPTY, CREATOR_EYEBROW, CREATOR_OUTLINE_BUTTON } from '@/constants/creator-theme'

/** 404：留在造境外壳内，给出回到世界的出口。 */
export function NotFoundPage() {
  return (
    <section className={CREATOR_EMPTY}>
      <Compass size={36} strokeWidth={1} aria-hidden />
      <p className={`${CREATOR_EYEBROW} justify-center`}>404 · BEYOND THIS WORLD</p>
      <h1>这条路尚未通向任何天地</h1>
      <p>页面不存在，或地址已被调整。</p>
      <Link className={CREATOR_OUTLINE_BUTTON} to="/worlds">
        返回我的世界
      </Link>
    </section>
  )
}
