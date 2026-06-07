interface ManagementTokenCache {
  token: string
  expiresAt: number
}

let tokenCache: ManagementTokenCache | null = null

async function getManagementToken(): Promise<string> {
  if (tokenCache && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token
  }

  const domain = process.env.AUTH0_DOMAIN!
  const clientId = process.env.AUTH0_MGMT_CLIENT_ID!
  const clientSecret = process.env.AUTH0_MGMT_CLIENT_SECRET!

  const response = await fetch(`https://${domain}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
      audience: `https://${domain}/api/v2/`,
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Failed to get Auth0 management token: ${body}`)
  }

  const data = (await response.json()) as { access_token: string; expires_in: number }

  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  }

  return tokenCache.token
}

export async function createAuth0User(email: string): Promise<{ userId: string }> {
  const domain = process.env.AUTH0_DOMAIN!
  const token = await getManagementToken()

  const password =
    Math.random().toString(36).slice(2) +
    Math.random().toString(36).toUpperCase().slice(2) +
    '!1'

  const response = await fetch(`https://${domain}/api/v2/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      email,
      password,
      connection: 'Username-Password-Authentication',
      verify_email: false,
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Failed to create Auth0 user: ${body}`)
  }

  const data = (await response.json()) as { user_id: string }
  return { userId: data.user_id }
}

export async function sendPasswordResetEmail(email: string): Promise<void> {
  const domain = process.env.AUTH0_DOMAIN!
  const clientId = process.env.AUTH0_CLIENT_ID!

  const response = await fetch(`https://${domain}/dbconnections/change_password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      email,
      connection: 'Username-Password-Authentication',
    }),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`Failed to send password reset email: ${body}`)
  }
}

export async function deleteAuth0User(auth0UserId: string): Promise<void> {
  const domain = process.env.AUTH0_DOMAIN!
  const token = await getManagementToken()

  const response = await fetch(`https://${domain}/api/v2/users/${encodeURIComponent(auth0UserId)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok && response.status !== 404) {
    const body = await response.text()
    throw new Error(`Failed to delete Auth0 user: ${body}`)
  }
}
