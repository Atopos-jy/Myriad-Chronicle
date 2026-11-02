import type { Character, Place } from '@/types/domain'

export interface PlaceNode {
  place: Place
  children: PlaceNode[]
  /** 当前所在角色：按 runtime_state.location 匹配地名派生，不是外键关联 */
  residents: Character[]
}

/**
 * 按 `parent_id` 组地点树。
 *
 * 父节点缺失（或数据里成环）的节点一律提升为根，否则它会从页面上消失。
 * 访问过的节点不再重复展开，因此即使存在环也不会无限递归。
 */
export function buildPlaceTree(places: Place[], characters: Character[]): PlaceNode[] {
  const nodes = new Map<string, PlaceNode>()
  for (const place of places) nodes.set(place.id, { place, children: [], residents: [] })

  const roots: PlaceNode[] = []
  for (const node of nodes.values()) {
    const parent = node.place.parent_id ? nodes.get(node.place.parent_id) : undefined
    if (parent && parent !== node) parent.children.push(node)
    else roots.push(node)
  }

  const reachable = new Set<string>()
  const walk = (list: PlaceNode[]) => {
    for (const node of list) {
      if (reachable.has(node.place.id)) continue
      reachable.add(node.place.id)
      walk(node.children)
      node.children.sort((a, b) => a.place.name.localeCompare(b.place.name, 'zh-Hans-CN'))
    }
  }
  walk(roots)

  for (const node of nodes.values()) {
    if (reachable.has(node.place.id)) continue
    roots.push(node)
    walk([node])
  }

  roots.sort((a, b) => a.place.name.localeCompare(b.place.name, 'zh-Hans-CN'))

  // 角色的 location 是自由文本（如「长安巷内墙影」），按包含匹配归到最具体的一处
  const depth = measureDepth(places)
  for (const character of characters) {
    const home = ownerOf(character, places, depth)
    if (home) nodes.get(home.id)?.residents.push(character)
  }

  return roots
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
