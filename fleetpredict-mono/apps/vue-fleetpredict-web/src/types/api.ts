export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface FetchResponse<T> {
  data: T | null
  error: Error | null
}

export interface FetchRequestOptions {
  headers?: Record<string, string>
  body?: unknown
}

export interface FetchMethods {
  get: <T>() => Promise<FetchResponse<T>>
  post: <T>() => Promise<FetchResponse<T>>
  put: <T>() => Promise<FetchResponse<T>>
  patch: <T>() => Promise<FetchResponse<T>>
  del: <T>() => Promise<FetchResponse<T>>
}

import type { SupabaseClient } from '@supabase/supabase-js'

export interface CoreMethods extends FetchMethods {
  member: () => FetchMethods
  organization: () => FetchMethods
  auth: () => FetchMethods
}

export interface ApiServiceMethods {
  core: () => CoreMethods
  supabase: () => SupabaseClient
}
