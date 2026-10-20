/**
 * 人物关系图：角色按圆周布局，关系为有向边。
 * 用原生 SVG 绘制，不引入图可视化库——节点规模在本平台量级下足够，
 * 且省掉 React Flow 的重依赖。
 */

import type { Character, Relationship } from '../../types/domain'

const WIDTH = 760
const HEIGHT = 480
const CENTER_X = WIDTH / 2
const CENTER_Y = HEIGHT / 2
const NODE_RADIUS = 34

interface Point {
  x: number
  y: number
}

/** 信任度 → 边颜色：正为绿（亲近），负为红（敌对），0 为灰。 */
function trustColor(trust: number): string {
  if (trust > 0) return '#059669'
  if (trust < 0) return '#dc2626'
  return '#a8a29e'
}

function trustWidth(trust: number): number {
  return 1 + Math.abs(trust) / 40
}

/** 角色按圆周均匀排布；只有一个角色时放中心。 */
function layout(characters: Character[]): Map<string, Point> {
  const pos = new Map<string, Point>()
  const n = characters.length
  if (n === 0) return pos
  if (n === 1) {
    pos.set(characters[0].id, { x: CENTER_X, y: CENTER_Y })
    return pos
  }
  const radius = Math.min(WIDTH, HEIGHT) / 2 - 80
  characters.forEach((c, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2
    pos.set(c.id, {
      x: CENTER_X + radius * Math.cos(angle),
      y: CENTER_Y + radius * Math.sin(angle),
    })
  })
  return pos
}

interface Props {
  characters: Character[]
  relationships: Relationship[]
  onSelectRelationship?: (relationship: Relationship) => void
}

export function RelationshipGraph({ characters, relationships, onSelectRelationship }: Props) {
  const pos = layout(characters)

  // 只画两端角色都还在图里的边（删角色后关系可能残留）
  const edges = relationships.filter(
    (r) => pos.has(r.from_character_id) && pos.has(r.to_character_id),
  )

  return (
    <div className="rounded-lg border border-stone-200 bg-white p-4">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img">
        <defs>
          {/* 三种信任度各一个箭头，避免 marker 复用导致颜色错乱 */}
          {['#059669', '#dc2626', '#a8a29e'].map((color) => (
            <marker
              key={color}
              id={`arrow-${color.slice(1)}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
            </marker>
          ))}
        </defs>

        {edges.map((rel) => {
          const from = pos.get(rel.from_character_id)!
          const to = pos.get(rel.to_character_id)!
          const color = trustColor(rel.trust)

          const dx = to.x - from.x
          const dy = to.y - from.y
          const len = Math.hypot(dx, dy) || 1
          const ux = dx / len
          const uy = dy / len

          // 端点收进节点边缘，避免箭头压在圆上
          const x1 = from.x + ux * NODE_RADIUS
          const y1 = from.y + uy * NODE_RADIUS
          const x2 = to.x - ux * NODE_RADIUS
          const y2 = to.y - uy * NODE_RADIUS

          // 中点沿法向偏移，双向关系才不会画成同一条线
          const mx = (x1 + x2) / 2
          const my = (y1 + y2) / 2
          const qx = mx + -uy * 28
          const qy = my + ux * 28

          return (
            <g key={rel.id} onClick={() => onSelectRelationship?.(rel)}>
              <path
                d={`M ${x1} ${y1} Q ${qx} ${qy} ${x2} ${y2}`}
                fill="none"
                stroke={color}
                strokeWidth={trustWidth(rel.trust)}
                markerEnd={`url(#arrow-${color.slice(1)})`}
                className={onSelectRelationship ? 'cursor-pointer' : ''}
              />
              {/* 关系类型标在曲线中点外侧 */}
              <text
                x={mx + -uy * 44}
                y={my + ux * 44}
                textAnchor="middle"
                className="fill-stone-500 text-[11px]"
              >
                {rel.type}
              </text>
            </g>
          )
        })}

        {characters.map((character) => {
          const p = pos.get(character.id)!
          return (
            <g key={character.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={NODE_RADIUS}
                fill="#fff"
                stroke="#d6d3d1"
                strokeWidth={1.5}
              />
              <text
                x={p.x}
                y={p.y + 4}
                textAnchor="middle"
                className="fill-stone-800 text-[13px]"
              >
                {character.name.length > 4 ? `${character.name.slice(0, 4)}…` : character.name}
              </text>
            </g>
          )
        })}
      </svg>

      <div className="mt-2 flex items-center gap-4 border-t border-stone-100 pt-3 text-[11px] text-stone-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 bg-emerald-600" />
          信任为正
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 bg-red-600" />
          信任为负
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 bg-stone-400" />
          中立
        </span>
        <span className="ml-auto text-stone-400">线宽代表 |信任度|，箭头指向关系对象</span>
      </div>
    </div>
  )
}
