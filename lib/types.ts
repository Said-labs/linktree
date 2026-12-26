export type Profile = {
  id: number; username: string; name: string; bio: string | null; avatar_url: string | null
  phone: string | null; email: string | null; theme: string | null
  status: string | null; location: string | null
  headline: string | null; about: string | null; cover_url: string | null; cv_url: string | null
}
export type Category = { id: string; name: string; emoji: string | null; sort: number }
export type LinkItem = {
  id: string; category_id: string | null; title: string; description: string | null; url: string
  icon_url: string | null; featured: boolean; active: boolean; sort: number
  badge: string | null; starts_at: string | null; ends_at: string | null; created_at: string | null
}
export type Social = { id: string; platform: string; url: string; sort: number }

// ===== Professional Identity Platform =====
export const EXPERIENCE_TYPES = ['education', 'work', 'internship', 'organization', 'volunteering'] as const
export const WORK_TYPES = ['remote', 'hybrid', 'onsite'] as const
export const SKILL_LEVELS = ['beginner', 'intermediate', 'advanced', 'expert'] as const
export const RECOMMENDATION_STATUSES = ['pending', 'approved', 'rejected'] as const
export const ACTIVITY_TYPES = ['achievement', 'project', 'learning', 'event', 'publication', 'milestone', 'announcement', 'other'] as const
export const PUBLICATION_TYPES = ['publication', 'research', 'paper', 'award', 'competition', 'achievement', 'recognition', 'other'] as const

export type ExperienceType = (typeof EXPERIENCE_TYPES)[number]
export type WorkType = (typeof WORK_TYPES)[number]
export type SkillLevel = (typeof SKILL_LEVELS)[number]
export type RecommendationStatus = (typeof RECOMMENDATION_STATUSES)[number]
export type ActivityType = (typeof ACTIVITY_TYPES)[number]
export type PublicationType = (typeof PUBLICATION_TYPES)[number]

type SystemFields = { id: string; created_at: string; updated_at: string }

export type Experience = SystemFields & {
  type: ExperienceType; institution: string; position: string; location: string | null
  work_type: WorkType | null; description: string | null
  responsibilities: string[]; achievements: string[]
  logo_url: string | null; website_url: string | null
  start_date: string; end_date: string | null; is_current: boolean
  published: boolean; sort: number
}
export type SkillCategory = SystemFields & { name: string; sort: number }
export type Skill = SystemFields & {
  name: string; category: string; description: string | null; level: SkillLevel | null
  experience_label: string | null; evidence_url: string | null; experience_id: string | null
  sort: number; published: boolean
}
export type Recommendation = SystemFields & {
  author_name: string; author_position: string | null; author_company: string | null
  author_avatar_url: string | null; author_profile_url: string | null
  relationship: string | null; content: string; given_at: string | null
  status: RecommendationStatus; published: boolean; sort: number
}
export type Activity = SystemFields & {
  type: ActivityType; title: string; description: string | null
  media_url: string | null; external_url: string | null
  activity_date: string | null; published_at: string | null
  published: boolean; sort: number
}
export type Publication = SystemFields & {
  type: PublicationType; title: string; publisher: string | null; description: string | null
  published_date: string | null; cover_url: string | null; external_url: string | null
  authors: string[]; category: string | null
  featured: boolean; published: boolean; sort: number
}

// ===== Payload API =====
type CreatePayload<T> = Omit<T, keyof SystemFields>

export type ContentMap = {
  experiences: Experience
  skill_categories: SkillCategory
  skills: Skill
  recommendations: Recommendation
  activities: Activity
  publications: Publication
}
export type ContentTable = keyof ContentMap
export type CreateInput<K extends ContentTable> =
  K extends 'activities' ? Omit<CreatePayload<Activity>, 'published_at'> : CreatePayload<ContentMap[K]>
export type UpdateInput<K extends ContentTable> = Partial<CreateInput<K>>

export type ApiResponse<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string; fields?: Record<string, string> }
