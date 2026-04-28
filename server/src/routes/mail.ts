import { Router, Request, Response, NextFunction } from "express"
import { getMsalClient, SCOPES } from "../msal"

const router = Router()

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.account || !req.session.accessToken) {
    return res.status(401).json({ error: "Unauthorized" })
  }
  next()
}

router.get("/mail", requireAuth, async (req, res) => {
  let token = req.session.accessToken!

  // Attempt silent token refresh via MSAL cache
  try {
    const result = await getMsalClient().acquireTokenSilent({
      account: req.session.account!,
      scopes: SCOPES,
    })
    if (result?.accessToken) {
      token = result.accessToken
      req.session.accessToken = token
    }
  } catch {
    // Use the stored token as-is
  }

  const graphRes = await fetch(
    "https://graph.microsoft.com/v1.0/me/messages?$top=20&$select=subject,from,receivedDateTime,bodyPreview",
    { headers: { Authorization: `Bearer ${token}` } }
  )

  if (!graphRes.ok) {
    const body = await graphRes.json().catch(() => ({})) as { error?: { message?: string; code?: string } }
    console.error("[mail] Graph error", graphRes.status, body?.error)
    return res.status(graphRes.status).json({
      error: body?.error?.message ?? `Graph API error ${graphRes.status}`,
      code: body?.error?.code,
    })
  }

  const data = await graphRes.json() as { value?: unknown[] }
  res.json(data.value ?? [])
})

export { router as mailRouter }
