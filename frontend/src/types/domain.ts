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

export interface WorldCreateInput {
  name: string
  description?: string
  genre?: string
  setting?: Partial<WorldSetting>
  rules?: Record<string, string>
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

export const GENRE_LABEL: Record<string, string> = {
  wuxia: '武侠',
  scifi: '科幻',
  fantasy: '奇幻',
  history: '历史',
}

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
