import type { AccountInfo } from "@azure/msal-node"
import "express-session"

declare module "express-session" {
  interface SessionData {
    account?: AccountInfo
    accessToken?: string
  }
}
