import { Router } from "express"
import { getMsalClient, SCOPES, REDIRECT_URI } from "../msal"

const router = Router()

const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:5173"

router.get("/login", async (req, res) => {
  try {
    const authUrl = await getMsalClient().getAuthCodeUrl({
      scopes: SCOPES,
      redirectUri: REDIRECT_URI,
    })
    res.redirect(authUrl)
  } catch (err) {
    console.error("[auth] login error", err)
    res.status(500).send("Failed to generate auth URL")
  }
})

router.get("/callback", async (req, res) => {
  try {
    const code = req.query.code as string | undefined
    if (!code) {
      return res.redirect(`${CLIENT_URL}/?error=no_code`)
    }

    const result = await getMsalClient().acquireTokenByCode({
      code,
      scopes: SCOPES,
      redirectUri: REDIRECT_URI,
    })

    req.session.accessToken = result!.accessToken
    req.session.account = result!.account ?? undefined
    res.redirect(`${CLIENT_URL}/dashboard`)
  } catch (err) {
    console.error("[auth] callback error", err)
    res.redirect(`${CLIENT_URL}/?error=auth_failed`)
  }
})

router.get("/me", (req, res) => {
  if (!req.session.account) {
    return res.status(401).json({ error: "Not authenticated" })
  }
  res.json({
    name: req.session.account.name,
    email: req.session.account.username,
  })
})

router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }))
})

export { router as authRouter }
