"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { getHostel } from "@/lib/hostels"
import { Loader2 } from "lucide-react"

const ALLOWED_EMAIL_DOMAIN = "@students.iiserpune.ac.in"

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [error, setError] = useState("")

  const router = useRouter()
  const params = useParams()
  const hostelSlug = params.hostel as string
  const hostel = getHostel(hostelSlug)

  useEffect(() => {
    if (!hostel) {
      router.push("/")
      return
    }

    const supabase = createClient()

    const checkSessionAndRedirect = async (userId: string, email: string | undefined) => {
      if (!email?.endsWith(ALLOWED_EMAIL_DOMAIN)) {
        setError(`Only ${ALLOWED_EMAIL_DOMAIN} accounts can sign in.`)
        await supabase.auth.signOut()
        setAuthLoading(false)
        return
      }

      try {
        const { data: profile } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle()

        if (profile) {
          router.push(`/${hostelSlug}/browse`)
        } else {
          router.push(`/${hostelSlug}/profile/create`)
        }
      } catch (err) {
        console.error("Error checking user profile:", err)
        setError("Failed to check user profile. Please try again.")
        setAuthLoading(false)
      }
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        checkSessionAndRedirect(session.user.id, session.user.email)
      } else {
        setAuthLoading(false)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        checkSessionAndRedirect(session.user.id, session.user.email)
      }
    })

    return () => subscription.unsubscribe()
  }, [hostel, hostelSlug, router])

  const handleGoogleSignIn = async () => {
    if (!hostel) return

    setLoading(true)
    setError("")

    const supabase = createClient()

    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/${hostelSlug}/login`,
        queryParams: {
          hd: "students.iiserpune.ac.in",
        },
      },
    })

    if (signInError) {
      console.error("Login error:", signInError)
      setError("Failed to sign in. Please try again.")
      setLoading(false)
    }
    // On success the browser navigates away to Google, then to /auth/callback.
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading authentication...</p>
        </div>
      </div>
    )
  }

  if (!hostel) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-6xl mb-4">{hostel.icon}</div>
          <CardTitle className="text-2xl">Login</CardTitle>
          <CardDescription>{hostel.name}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

          <Button onClick={handleGoogleSignIn} disabled={loading} className="w-full" size="lg">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </>
            )}
          </Button>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Only {ALLOWED_EMAIL_DOMAIN} accounts can sign in. By signing in, you agree to our terms of service and
              privacy policy.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
