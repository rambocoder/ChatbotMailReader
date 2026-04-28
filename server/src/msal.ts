import { ConfidentialClientApplication } from "@azure/msal-node"

// Lazy singleton — created on first use so env vars are loaded first
let _client: ConfidentialClientApplication | undefined

export function getMsalClient(): ConfidentialClientApplication {
  if (!_client) {
    _client = new ConfidentialClientApplication({
      auth: {
        clientId: process.env.AZURE_AD_CLIENT_ID!,
        authority: `https://login.microsoftonline.com/${process.env.AZURE_AD_TENANT_ID}`,
        clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      },
    })
  }
  return _client
}

export const SCOPES = [
  "openid",
  "profile",
  "email",
  "Mail.Read",
  "offline_access",
  "Sites.Read.All",
  "Files.Read.All",
]

export const REDIRECT_URI =
  process.env.AUTH_REDIRECT_URI ?? "http://localhost:3001/auth/callback"
