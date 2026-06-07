import { useApiRequestHandler } from '@/composables/api/useApiRequest'
import type { RouteOptimizeRequest, RouteOptimizeResponse } from '@/types/routeOptimization'

interface ApiResponse<T> {
  success: boolean
  data: T
}

export function useRouteOptimization() {
  async function optimizeRoute(request: RouteOptimizeRequest) {
    const { data, error: fetchError } = await useApiRequestHandler('/routes/optimize', { body: request })
      .core().organization()
      .post<ApiResponse<RouteOptimizeResponse>>()

    return { data: data?.data ?? null, error: fetchError }
  }

  return { optimizeRoute }
}
