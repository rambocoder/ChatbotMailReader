import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

interface User {
  name: string
  email: string
}

interface Email {
  id: string
  subject: string
  from: { emailAddress: { name: string; address: string } }
  receivedDateTime: string
  bodyPreview: string
}

function EmailSkeleton() {
  return (
    <ul className="space-y-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i} className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm animate-pulse">
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-2/3" />
            <div className="h-3 bg-gray-100 rounded w-1/3" />
            <div className="h-3 bg-gray-100 rounded w-full mt-2" />
            <div className="h-3 bg-gray-100 rounded w-5/6" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [emails, setEmails] = useState<Email[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sessionDebug, setSessionDebug] = useState<object | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    async function load() {
      const userRes = await fetch("/auth/me")
      if (userRes.status === 401) {
        navigate("/")
        return
      }
      const userData = await userRes.json()
      setUser(userData)
      setSessionDebug(userData)

      const mailRes = await fetch("/api/mail")
      if (!mailRes.ok) {
        const err = await mailRes.json()
        setError(`${mailRes.status} ${err.code ?? ""}: ${err.error}`)
      } else {
        setEmails(await mailRes.json())
      }
      setLoading(false)
    }
    load().catch(() => setLoading(false))
  }, [navigate])

  async function signOut() {
    await fetch("/auth/logout", { method: "POST" })
    navigate("/")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Inbox</h1>
            {user && (
              <p className="text-sm text-gray-500">{user.name} · {user.email}</p>
            )}
          </div>
          <button
            onClick={signOut}
            className="px-4 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-6">
        <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Recent emails</h2>

        {loading ? (
          <EmailSkeleton />
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm space-y-1">
            <p className="font-medium">Failed to load emails</p>
            <p className="text-red-500">{error}</p>
          </div>
        ) : emails.length === 0 ? (
          <p className="text-center text-gray-400 py-12">No emails found.</p>
        ) : (
          <ul className="space-y-3">
            {emails.map((email) => (
              <li
                key={email.id}
                className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 truncate">
                      {email.subject || "(no subject)"}
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {email.from.emailAddress.name}{" "}
                      <span className="text-gray-400">&lt;{email.from.emailAddress.address}&gt;</span>
                    </p>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2 leading-relaxed">
                      {email.bodyPreview}
                    </p>
                  </div>
                  <time className="text-xs text-gray-400 whitespace-nowrap pt-0.5">
                    {new Date(email.receivedDateTime).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </time>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Debug: session info */}
        <details className="mt-8">
          <summary className="text-xs font-medium text-gray-400 uppercase tracking-wide cursor-pointer select-none">
            Session debug
          </summary>
          <pre className="mt-2 p-4 bg-gray-900 text-green-400 text-xs rounded-xl overflow-x-auto whitespace-pre-wrap break-all">
            {JSON.stringify(sessionDebug, null, 2)}
          </pre>
        </details>
      </main>
    </div>
  )
}
