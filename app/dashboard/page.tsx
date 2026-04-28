import { auth, signOut } from "@/auth"
import { redirect } from "next/navigation"
import { Suspense } from "react"

interface Email {
  id: string
  subject: string
  from: { emailAddress: { name: string; address: string } }
  receivedDateTime: string
  bodyPreview: string
}

async function EmailList({ accessToken }: { accessToken: string }) {
  const res = await fetch(
    "https://graph.microsoft.com/v1.0/me/messages?$top=20&$select=subject,from,receivedDateTime,bodyPreview",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  )

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}))
    const errorMessage = errorBody?.error?.message ?? "Unknown error"
    const errorCode = errorBody?.error?.code ?? ""
    console.error("[Graph] emails error", res.status, errorCode, errorMessage)
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm space-y-1">
        <p className="font-medium">Failed to load emails — {res.status} {errorCode}</p>
        <p className="text-red-500">{errorMessage}</p>
      </div>
    )
  }

  const data = await res.json()
  const emails: Email[] = data.value ?? []

  if (emails.length === 0) {
    return (
      <p className="text-center text-gray-400 py-12">No emails found.</p>
    )
  }

  return (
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
  )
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

export default async function Dashboard() {
  const session = await auth()
  if (!session) redirect("/")

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Inbox</h1>
            <p className="text-sm text-gray-500">
              {session.user?.name} · {session.user?.email}
            </p>
          </div>
          <form
            action={async () => {
              "use server"
              await signOut({ redirectTo: "/" })
            }}
          >
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      {/* Token refresh warning */}
      {session.error === "RefreshAccessTokenError" && (
        <div className="max-w-3xl mx-auto px-6 mt-4">
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 text-sm">
            Your session could not be refreshed. Please sign out and sign back in.
          </div>
        </div>
      )}

      {/* Email list */}
      <main className="max-w-3xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide">Recent emails</h2>
        </div>
        <Suspense fallback={<EmailSkeleton />}>
          <EmailList accessToken={session.accessToken!} />
        </Suspense>

        {/* Debug: session / JWT */}
        <details className="mt-8">
          <summary className="text-xs font-medium text-gray-400 uppercase tracking-wide cursor-pointer select-none">
            Session / JWT debug
          </summary>
          <pre className="mt-2 p-4 bg-gray-900 text-green-400 text-xs rounded-xl overflow-x-auto whitespace-pre-wrap break-all">
            {JSON.stringify(session, null, 2)}
          </pre>
        </details>
      </main>
    </div>
  )
}
