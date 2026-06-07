export type AnnouncementType = 'feature' | 'update' | 'maintenance' | 'news'
export type UpdateType = 'release' | 'bugfix' | 'improvement'

export interface Announcement {
  id: string
  type: AnnouncementType
  title: string
  description: string
  date: string
  isNew?: boolean
  link?: string
  linkText?: string
}

export interface DeveloperUpdate {
  id: string
  version?: string
  title: string
  description: string
  date: string
  changes?: string[]
  type: UpdateType
}
