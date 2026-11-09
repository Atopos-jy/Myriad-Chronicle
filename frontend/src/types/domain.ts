/**
 * 业务领域类型：与后端 app/api/schemas/{world,character,relationship}.py 对齐。
 * 字段命名沿用后端 snake_case，避免转换层产生不一致。
 */

// ---------------- 世界 ----------------

export interface WorldSetting {
  era: string
  geography: string[]
  culture: string
  technology_level: string
  power_system: Record<string, unknown>
  discoverable?: boolean
  narrative_tone?: string
}

/** 世界列表项（比详情多 character_count） */
export interface WorldListItem {
  id: string
  name: string
  description: string
  genre: string
  created_at: string
  updated_at: string
  character_count: number
}

export type PublicWorldItem = Omit<WorldListItem, 'character_count'>

/** 世界详情 */
export interface World {
  id: string
  name: string
  description: string
  genre: string
  setting: WorldSetting
  rules: Record<string, string>
  global_state: Record<string, unknown>
  /** 时间线：时间推进与重大事件序列 */
  timeline: Record<string, unknown>
  created_at: string
  updated_at: string
}

/**
 * 山河志的地点。
 *
 * 只描述「在哪里」：层级由 parent_id 表达，`kind` 只决定图标与筛选，
 * 不参与业务分支。坐标是归一化的世界画布位置（0..1），未放置时为空。
 * 在场角色不在这里存关系，由角色的 runtime_state.location 对应；
 * 势力格局是组织概念，尚未建模。
 */
export type PlaceKind = 'region' | 'city' | 'town' | 'mountain' | 'water' | 'site'

export interface Place {
  id: string
  world_id: string
  name: string
  description: string
  kind: PlaceKind
  parent_id: string | null
  position_x: number | null
  position_y: number | null
  created_at: string
  updated_at: string
}

export interface PlaceInput {
  name: string
  description?: string
  kind?: PlaceKind
  parent_id?: string | null
  position_x?: number | null
  position_y?: number | null
}

export interface WorldCreateInput {
  name: string
  description?: string
  genre?: string
  setting?: Partial<WorldSetting>
  rules?: Record<string, string | null>
  global_state?: Record<string, unknown>
  timeline?: Record<string, unknown>
}

// ---------------- 角色：spec 七模块 ----------------

/** 人物身份：这个角色是谁 */
export interface CharacterIdentity {
  name: string
  age: number | null
  gender: string
  occupation: string
  origin: string
  background: string
  public_identity: string
  hidden_identity: string[]
}

/** 人格模型：想做什么 */
export interface CharacterPersonality {
  traits: string[]
  values: string[]
  beliefs: string[]
  fear: string[]
  weakness: string[]
}

/** 行为规则：允许做什么 */
export interface BehaviorRules {
  allow_rules: string[]
  forbidden_rules: string[]
  conditional_rules: Array<Record<string, unknown>>
}

/** 情绪状态 */
export interface EmotionState {
  primary_emotion: string
  intensity: number
  cause: string
  duration: string
}

/** 目标：type 区分长期 / 短期 */
export interface Goal {
  type: 'long' | 'short'
  description: string
  priority: number
  progress: number
  status: string
  deadline: string
}

/** 角色详情：主表 + 七模块聚合 + 运行时状态 */
export interface Character {
  id: string
  world_id: string
  name: string
  status: string
  created_at: string
  updated_at: string
  identity: CharacterIdentity | null
  personality: CharacterPersonality | null
  behavior_rules: BehaviorRules | null
  emotion_state: EmotionState | null
  goals: Goal[]
  runtime_state: RuntimeState | null
}

export interface CharacterCreateInput {
  name: string
  status?: string
  identity?: Partial<CharacterIdentity>
  personality?: Partial<CharacterPersonality>
  behavior_rules?: Partial<BehaviorRules>
  emotion_state?: Partial<EmotionState>
  goals?: Goal[]
  runtime_state?: Partial<RuntimeState>
}

export type CharacterUpdateInput = Partial<CharacterCreateInput>

// ---------------- 人物关系（有向） ----------------

export interface Relationship {
  id: string
  world_id: string
  from_character_id: string
  to_character_id: string
  type: string
  trust: number
  intimacy: number
  summary: string
  updated_at: string
  from_character_name: string
  to_character_name: string
}

export interface RelationshipCreateInput {
  to_character_id: string
  type?: string
  trust?: number
  intimacy?: number
  summary?: string
}

export type RelationshipUpdateInput = Partial<
  Pick<Relationship, 'type' | 'trust' | 'intimacy' | 'summary'>
>

// ---------------- 展示用常量 ----------------

/** 题材标签、封面与推荐位等展示配置见 constants/world.ts。 */

/** 角色状态取值（冻结方案 §5.1） */
export const CHARACTER_STATUS_LABEL: Record<string, string> = {
  active: '活跃',
  frozen: '冻结',
  deleted: '已删除',
}

// ---------------- 用户与认证 ----------------

export interface User {
  id: string
  email: string
  username: string
  created_at: string
}

/** 注册 / 登录成功返回：token + 用户，前端不必再查一次 /me */
export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface RegisterInput {
  email: string
  username: string
  password: string
}

export interface LoginInput {
  email: string
  password: string
}

// ---------------- 记忆与运行时状态 ----------------

/** 三类记忆：短期 / 长期 / 核心事实 */
export type MemoryType = 'short_term' | 'long_term' | 'core_fact'

export interface CharacterMemory {
  id: string
  character_id: string
  memory_type: string
  content: string
  importance: number
  emotion_tag: string[]
  source_event: string | null
  created_at: string
}

export interface MemoryCreateInput {
  memory_type?: MemoryType
  content: string
  importance?: number
  emotion_tag?: string[]
}

/** 运行时状态：高频变化字段 */
export interface RuntimeState {
  character_id: string
  health: number
  location: string
  current_chapter: string | null
  updated_at: string
}

export const MEMORY_TYPE_LABEL: Record<string, string> = {
  short_term: '短期记忆',
  long_term: '长期记忆',
  core_fact: '核心事实',
}

export interface EmotionChange {
  primary_emotion: string
  intensity: number
  cause: string
  duration: string
}
export interface GoalUpdate {
  description: string
  progress: number | null
  status: string | null
}
export interface MemoryWrite {
  memory_type: string
  content: string
  importance: number
  emotion_tag: string[]
}
export interface RuntimeChange {
  health_delta: number
  location: string | null
}
export interface CharacterAction {
  character_id: string
  character_name: string
  action: string
  dialogue: string
  reasoning: string
  emotion: EmotionChange | null
  goal_updates: GoalUpdate[]
  memory_writes: MemoryWrite[]
  runtime_change: RuntimeChange | null
  violated_rules: string[]
  applied: Record<string, unknown>
}

// ---------------- 剧情与章节 ----------------

/** 章节六状态，见 story.spec.md §3。 */
export type ChapterState =
  | 'IDLE'
  | 'EVENT_TRIGGER'
  | 'CHARACTER_INTERACTION'
  | 'USER_CHOICE'
  | 'STORY_RESOLUTION'
  | 'CHAPTER_END'

export const CHAPTER_STATE_LABEL: Record<ChapterState, string> = {
  IDLE: '待机',
  EVENT_TRIGGER: '事件触发',
  CHARACTER_INTERACTION: '角色交互',
  USER_CHOICE: '等待选择',
  STORY_RESOLUTION: '剧情结算',
  CHAPTER_END: '本章结束',
}

/**
 * 已提交事件的事实类型。
 *
 * 不列 `rejected`：那是被规则拦下的请求，未真正发生，属审计记录，
 * 后端默认也不会把它放进事实流。
 */
export const EVENT_TYPE_LABEL: Record<string, string> = {
  story: '剧情',
  character: '角色行动',
  world: '世界变化',
  user_choice: '用户选择',
  ending: '结局',
  oracle: '神谕',
}

export interface Chapter {
  id: string
  world_id: string
  chapter_index: number
  title: string
  state: ChapterState
  summary: string
  /** 状态机中间数据：reactions / pending_options / event_text 等 */
  context: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface ChapterNovel {
  chapter_text: string
  summary: string
  unresolved_hooks: string[]
  sources: { id: string; description: string }[]
}

/** 用户可选的行动选项。 */
export interface StoryOption {
  id: string
  label: string
  action: string
}

export interface StoryEvent {
  id: string
  world_id: string
  chapter_id: string | null
  type: string
  trigger: Record<string, unknown>
  /** 参与角色的 id 列表 */
  participants: string[]
  impact: Record<string, unknown>
  /** 自由结构：剧情事件含 world_check 与 reactions，审计事件含校验明细 */
  result: Record<string, unknown>
  created_at: string
}

/** 角色对事件的一次反应（精简版，完整版见 CharacterAction）。 */
export interface CharacterReaction {
  character_id: string
  character_name: string
  action: string
  dialogue: string
  reasoning: string
}

export interface ChapterCreateInput {
  title?: string
  chapter_index?: number
}

export interface AdvanceInput {
  /** 只在 IDLE 阶段有意义，描述本章开场发生什么 */
  event?: string
  /** 留空则取世界上全部活跃角色 */
  participants?: string[]
  /** 是否在角色交互后停下来等用户选择 */
  require_choice?: boolean
}

export interface AdvanceResult {
  chapter: Chapter
  event: StoryEvent | null
  reactions: CharacterReaction[]
  options: StoryOption[]
  awaiting_choice: boolean
  /** 形如 "IDLE→EVENT_TRIGGER" */
  transitions: string[]
}

export interface ChooseResult {
  chapter: Chapter
  choice: StoryOption
  effect: Record<string, unknown>
  transitions: string[]
}

