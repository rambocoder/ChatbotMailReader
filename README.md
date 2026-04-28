# ChatbotMailReader

A Next.js 14 app that authenticates users via Microsoft Entra ID and reads their Outlook emails and SharePoint documents using Microsoft Graph API.

## Setup

### 1. Register an App in Microsoft Entra ID

1. Go to [Azure Portal](https://portal.azure.com) → **Microsoft Entra ID** → **App registrations** → **New registration**
2. Name: anything (e.g. `ChatbotMailReader`)
3. Supported account types: *Accounts in this organizational directory only* (or Multitenant if needed)
4. Redirect URIs — add both:
   - `http://localhost:3000/api/auth/callback/microsoft-entra-id` (local dev)
   - `https://ChatbotMailReaderAzure2026.azurewebsites.net/api/auth/callback/microsoft-entra-id` (production)
5. Click **Register**

### 2. Add API Permissions

In your app registration:

1. **API permissions** → **Add a permission** → **Microsoft Graph** → **Delegated permissions**
2. Add the following permissions:

   | Permission | Purpose |
   |---|---|
   | `Mail.Read` | Read user emails |
   | `User.Read` | Read user profile |
   | `Sites.Read.All` | Read SharePoint site contents and documents |
   | `Files.Read.All` | Read files in SharePoint document libraries |
   | *(search uses `Sites.Read.All`)* | `Sites.Search.All` only exists as an app permission, not delegated |
   | `offline_access`, `openid`, `profile`, `email` | Auth / session |

3. No admin consent required — users consent on sign-in

### 3. Create a Client Secret

1. **Certificates & secrets** → **New client secret**
2. Copy the **Value** immediately (shown only once)

### 4. Fill in Environment Variables

Copy your values into `.env.local`:

```
AUTH_SECRET=<generate with: openssl rand -base64 32>
AZURE_AD_CLIENT_ID=<Application (client) ID from app registration overview>
AZURE_AD_CLIENT_SECRET=<client secret value from step 3>
AZURE_AD_TENANT_ID=<Directory (tenant) ID from app registration overview>
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Azure App Service

### Build settings

- **Runtime stack**: Node.js 20 LTS
- **Startup command**: `node_modules/.bin/next start`
- **Build command**: `npm run build`

### App Settings (Environment Variables)

Add all four variables from `.env.local` under **Configuration → Application settings**:

| Name | Value |
|------|-------|
| `AUTH_SECRET` | your secret |
| `AZURE_AD_CLIENT_ID` | your client ID |
| `AZURE_AD_CLIENT_SECRET` | your client secret |
| `AZURE_AD_TENANT_ID` | your tenant ID |
| `AUTH_URL` | `https://ChatbotMailReaderAzure2026.azurewebsites.net` |

> **Note**: `AUTH_URL` is required in production for next-auth v5 to construct correct redirect URLs.

---

## SharePoint — Graph API Reference

All calls require the `Authorization: Bearer <accessToken>` header (same token used for mail).

### Search SharePoint

```
POST https://graph.microsoft.com/v1.0/search/query
Content-Type: application/json

{
  "requests": [{
    "entityTypes": ["driveItem", "site"],
    "query": { "queryString": "your search term" },
    "size": 20
  }]
}
```

### List all sites

```
GET https://graph.microsoft.com/v1.0/sites?search=*
```

### List a site's document libraries (drives)

```
GET https://graph.microsoft.com/v1.0/sites/{site-id}/drives
```

### Browse files in a library

```
GET https://graph.microsoft.com/v1.0/sites/{site-id}/drives/{drive-id}/root/children
```

### Download / read a file

```
GET https://graph.microsoft.com/v1.0/sites/{site-id}/drives/{drive-id}/items/{item-id}/content
```

### Get a specific site by hostname and path

```
GET https://graph.microsoft.com/v1.0/sites/{hostname}:/{server-relative-path}
```

> **Re-consent note:** Because new scopes were added (`Sites.Read.All`, `Files.Read.All`, `Sites.Search.All`), existing signed-in users must sign out and sign back in to grant consent for the new permissions.

---

## Project Structure

```
├── auth.ts                          # next-auth config, token refresh logic
├── middleware.ts                    # protects /dashboard route
├── app/
│   ├── layout.tsx                   # root layout
│   ├── page.tsx                     # home / sign-in page
│   ├── dashboard/
│   │   └── page.tsx                 # email list (server component)
│   └── api/auth/[...nextauth]/
│       └── route.ts                 # next-auth route handler
└── types/
    └── next-auth.d.ts               # session type augmentation
```
