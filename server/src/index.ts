import dotenv from "dotenv"
dotenv.config()

import express from "express"
import session from "express-session"
import path from "path"
import { authRouter } from "./routes/auth"
import { mailRouter } from "./routes/mail"

const app = express()
const PORT = process.env.PORT ?? 3001
const isProd = process.env.NODE_ENV === "production"

app.set("trust proxy", 1)
app.use(express.json())

app.use(
  session({
    secret: process.env.AUTH_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: isProd,
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
)

app.use("/auth", authRouter)
app.use("/api", mailRouter)

// In production, serve the built React app
if (isProd) {
  const clientDist = path.join(__dirname, "../../client/dist")
  app.use(express.static(clientDist))
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"))
  })
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
