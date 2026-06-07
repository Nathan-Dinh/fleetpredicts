import router from '@/router/index'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/plugins/supabase'
import type { FetchRequestOptions, FetchResponse, ApiServiceMethods, HttpMethod } from '@/types/api'

async function executeRequest<T>(method: HttpMethod, url: string, options: RequestInit): Promise<FetchResponse<T>> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30_000)

  try {
    const response = await fetch(url, { ...options, method, signal: controller.signal })

    if (!response.ok) {
      return { data: null, error: new Error(`${response.status} ${response.statusText}`) }
    }

    const text = await response.text()
    return { data: text ? (JSON.parse(text) as T) : null, error: null }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { data: null, error: new Error('Request timed out or was cancelled') }
    }
    return { data: null, error: err instanceof Error ? err : new Error(String(err)) }
  } finally {
    clearTimeout(timeoutId)
  }
}

function buildServiceMethods(
  baseUrl: string,
  endpoint: string,
  options: FetchRequestOptions,
): import('@/types/api').FetchMethods {
  const url = `${baseUrl}${endpoint}`

  async function request<T>(method: HttpMethod): Promise<FetchResponse<T>> {
    const token = useAuthStore().accessToken

    const init: RequestInit = {
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      credentials: 'include',
      ...(options.body ? { body: JSON.stringify({ request: options.body, meta: { userInformation: useAuthStore().profile } }) } : {}),
    }

    const result = await executeRequest<T>(method, url, init)
    if (result.error?.message.startsWith('401')) {
      router.push({ name: 'home' })
    }
    return result
  }

  return {
    get: <T>() => request<T>('GET'),
    post: <T>() => request<T>('POST'),
    put: <T>() => request<T>('PUT'),
    patch: <T>() => request<T>('PATCH'),
    del: <T>() => request<T>('DELETE'),
  }
}

export function useApiRequestHandler(endpoint: string = '', options: FetchRequestOptions = {}): ApiServiceMethods {
  return {
    core: () => ({
      ...buildServiceMethods('/core/api', endpoint, options),
      member: () => buildServiceMethods('/core/api/member', endpoint, options),
      organization: () => buildServiceMethods('/core/api/organization', endpoint, options),
      auth: () => buildServiceMethods('/core/api/auth', endpoint, options),
    }),
    supabase: () => supabase,
  }
}
