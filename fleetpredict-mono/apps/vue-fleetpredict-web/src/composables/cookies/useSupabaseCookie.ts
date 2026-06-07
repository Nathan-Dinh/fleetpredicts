export function useSupabaseCookie() {
  function getAuthCookie(): string | null {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
    const projectRef = new URL(supabaseUrl).hostname.split('.')[0]
    const cookieName = `sb-${projectRef}-auth-token`

    const match = document.cookie.split('; ').find((c) => c.startsWith(`${cookieName}=`))

    return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null
  }

  return {
    getAuthCookie,
  }
}
