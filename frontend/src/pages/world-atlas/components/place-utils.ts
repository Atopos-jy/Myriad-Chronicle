/**
 * 地点数据的派生工具。
 *
 * 都从 `places` + `characters` 现算，不落库：层级由 parent_id 表达，
 * 「谁在这里」由角色位置名称匹配，改数据即改视图。
 */

import type { Character, Place } from '@/types/domain'

/**
 * 地点 id → 在此角色。
 *
 * 角色的 location 是自由文本（如「长安巷内墙影」），按包含匹配归到最具体的一处；
 * 这是派生视图，不是外键，改地名就会重新匹配。
 */
export function residentsByPlace(
  places: Place[],
  characters: Character[],
): Map<string, Character[]> {
  const depth = measureDepth(places)
  const found = new Map<string, Character[]>()
  for (const character of characters) {
    const home = ownerOf(character, places, depth)
    if (!home) continue
    found.set(home.id, [...(found.get(home.id) ?? []), character])
  }
  return found
}

/** 每个地点的层级深度；父链成环时按已走过的深度截断。 */
function measureDepth(places: Place[]): Map<string, number> {
  const byId = new Map(places.map((place) => [place.id, place]))
  const depth = new Map<string, number>()
  for (const place of places) {
    let level = 0
    let cursor: Place | undefined = byId.get(place.parent_id ?? '')
    const seen = new Set([place.id])
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id)
      level += 1
      cursor = byId.get(cursor.parent_id ?? '')
    }
    depth.set(place.id, level)
  }
  return depth
}

/** 一个角色只归属一处：名字最长的优先（更具体），同长时取层级更深的。 */
function ownerOf(
  character: Character,
  places: Place[],
  depth: Map<string, number>,
): Place | null {
  const location = character.runtime_state?.location?.trim()
  if (!location) return null

  let best: Place | null = null
  for (const place of places) {
    const name = place.name.trim()
    if (!name || !location.includes(name)) continue
    if (
      !best ||
      name.length > best.name.length ||
      (name.length === best.name.length &&
        (depth.get(place.id) ?? 0) > (depth.get(best.id) ?? 0))
    ) {
      best = place
    }
  }
  return best
}

/** 某地点及其全部下级，用于编辑时排除「自己的下级」当上级。 */
export function collectDescendantIds(places: Place[], placeId: string): Set<string> {
  const children = new Map<string, string[]>()
  for (const place of places) {
    if (!place.parent_id) continue
    children.set(place.parent_id, [...(children.get(place.parent_id) ?? []), place.id])
  }

  const found = new Set<string>()
  const queue = [...(children.get(placeId) ?? [])]
  while (queue.length) {
    const id = queue.shift() as string
    if (found.has(id)) continue
    found.add(id)
    queue.push(...(children.get(id) ?? []))
  }
  return found
}
