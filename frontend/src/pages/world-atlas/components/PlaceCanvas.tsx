/**
 * 山河志的画布层：底图 + SVG 数据点。
 *
 * 分层是刻意的：
 * - 底层是题材场景图，只作装饰，不含任何真实地理信息，所以永不重绘；
 * - 上层是 SVG，标记点、名称、选中光环都由数据驱动，增删地点只改这一层。
 * 因此「按坐标加一个地点」不会去重新生成图片，也不会扰动其它地点的位置。
 *
 * 坐标系：viewBox 固定为 ATLAS_CANVAS，地点坐标归一化到 0..1，
 * 容器保持同一宽高比，屏幕尺寸变化只整体缩放。
 */

import { ATLAS_CANVAS, PLACE_KINDS } from '@/constants/atlas'
import type { Character, Place } from '@/types/domain'

interface Props {
  /** 已落点的地点；未放置的由页面上的待放置列表处理 */
  places: Place[]
  /** 地点 id → 在此角色，仅用于标记角标 */
  residents: Map<string, Character[]>
  selectedId: string | null
  /** 处于放置模式的地点；非空时点击画布即落点 */
  placing: Place | null
  /** 搜索/筛选未命中的地点，只减淡而不隐藏：地图不能因为筛选而整块重排 */
  dimmedIds?: Set<string>
  /** 底图，题材场景图；缺失时只显示纸面渐变 */
  scenery?: string
  onSelect: (place: Place) => void
  onPlace: (position: { x: number; y: number }) => void
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const round4 = (value: number) => Math.round(value * 10000) / 10000

export function PlaceCanvas({
  places,
  residents,
  selectedId,
  placing,
  dimmedIds,
  scenery,
  onSelect,
  onPlace,
}: Props) {
  const pick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!placing) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    onPlace({
      x: round4(clamp01((event.clientX - rect.left) / rect.width)),
      y: round4(clamp01((event.clientY - rect.top) / rect.height)),
    })
  }

  return (
    <div className="relative overflow-x-auto">
      <div
        className={
          'relative min-w-[720px] overflow-hidden rounded-[3px] border ' +
          (!placing
            ? 'border-[#c9a66e2e]'
            : 'border-[#c9a66e99] shadow-[0_0_0_1px_#c9a66e33_inset]')
        }
      >
        {/* 底图：装饰层，与数据无关 */}
        <div className="pointer-events-none absolute inset-0 bg-[#0b1417]" aria-hidden>
          {scenery && (
            <img
              src={scenery}
              alt=""
              className="h-full w-full object-cover opacity-20 saturate-50"
            />
          )}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,#2a3b3226,transparent_60%),radial-gradient(circle_at_75%_80%,#1b2c3333,transparent_55%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#0b141780,transparent_35%,#0b1417b3)]" />
        </div>

        {/* 数据层：只有这一层随地点变化 */}
        <svg
          viewBox={`0 0 ${ATLAS_CANVAS.width} ${ATLAS_CANVAS.height}`}
          preserveAspectRatio="none"
          className={`relative block w-full ${placing ? 'cursor-crosshair' : 'cursor-default'}`}
          role="group"
          aria-label="世界地图"
          onClick={pick}
        >
          {/* 经纬网：纯装饰，帮助判断相对方位 */}
          <g stroke="#c9a66e" strokeOpacity="0.08" strokeWidth="1">
            {Array.from({ length: 9 }, (_, index) => (
              <line
                key={`v-${index}`}
                x1={(ATLAS_CANVAS.width / 10) * (index + 1)}
                y1={0}
                x2={(ATLAS_CANVAS.width / 10) * (index + 1)}
                y2={ATLAS_CANVAS.height}
              />
            ))}
            {Array.from({ length: 6 }, (_, index) => (
              <line
                key={`h-${index}`}
                x1={0}
                y1={(ATLAS_CANVAS.height / 7) * (index + 1)}
                x2={ATLAS_CANVAS.width}
                y2={(ATLAS_CANVAS.height / 7) * (index + 1)}
              />
            ))}
          </g>

          {places.map((place) => {
            const meta = PLACE_KINDS[place.kind] ?? PLACE_KINDS.site
            const Icon = meta.icon
            const x = (place.position_x ?? 0) * ATLAS_CANVAS.width
            const y = (place.position_y ?? 0) * ATLAS_CANVAS.height
            const selected = place.id === selectedId
            const here = residents.get(place.id) ?? []
            // 区域是面状概念，用更大的空心标记与城镇的点区分开
            const radius = place.kind === 'region' ? 26 : 16

            return (
              <g
                key={place.id}
                transform={`translate(${x},${y})`}
                opacity={dimmedIds?.has(place.id) ? 0.22 : 1}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`${place.name}，${meta.label}${here.length ? `，在此 ${here.length} 人` : ''}`}
                onClick={(event) => {
                  // 放置模式下，点在已有标记上也应当落点，事件交给画布换算坐标
                  if (placing) return
                  event.stopPropagation()
                  onSelect(place)
                }}
                onKeyDown={(event) => {
                  if (placing) return
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    event.stopPropagation()
                    onSelect(place)
                  }
                }}
              >
                {selected && (
                  <circle
                    r={radius + 10}
                    fill="none"
                    stroke={meta.tone}
                    strokeOpacity="0.55"
                    strokeWidth="2"
                  />
                )}
                <circle
                  r={radius}
                  fill={place.kind === 'region' ? '#0b141733' : '#0b1417cc'}
                  stroke={meta.tone}
                  strokeWidth={selected ? 3 : 1.6}
                  strokeOpacity={selected ? 1 : 0.75}
                />
                <Icon
                  x={-radius / 2}
                  y={-radius / 2}
                  size={radius}
                  color={meta.tone}
                  strokeWidth={1.4}
                  aria-hidden
                />
                <text
                  y={radius + 22}
                  textAnchor="middle"
                  fontSize="22"
                  fill={selected ? '#f5e4c3' : '#cfc3a8'}
                  className="font-serif"
                >
                  {place.name}
                </text>
                {here.length > 0 && (
                  <>
                    <circle cx={radius} cy={-radius} r={12} fill="#8a2f27" stroke="#0b1417" strokeWidth="2" />
                    <text
                      x={radius}
                      y={-radius + 5}
                      textAnchor="middle"
                      fontSize="15"
                      fill="#f3e2cf"
                    >
                      {here.length}
                    </text>
                  </>
                )}
              </g>
            )
          })}
        </svg>

        {placing && (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center p-3">
            <p className="rounded-[2px] border border-[#c9a66e5c] bg-[#0b1417e6] px-4 py-2 text-[12px] text-[#e6d6b6]">
              点击地图为「{placing.name}」落点
            </p>
          </div>
        )}

        {!placing && places.length === 0 && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-[13px] text-[#8e9a95]">
            还没有落点的地点，先在下方待放置区选择一处落点
          </p>
        )}
      </div>
    </div>
  )
}
