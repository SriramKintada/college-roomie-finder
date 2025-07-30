"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from "firebase/auth"
import { doc, getDoc } from "firebase/firestore"
import { auth, db } from "@/lib/firebase"
import { Loader2 } from "lucide-react"

const hostelInfo = {
  "hostel-1-bs-boys": {
    name: "Hostel 1 - BS Boys",
    collection: "users_hostel1_boys",
    icon: "🏠",
  },
  "hostel-2-ms-phd-boys": {
    name: "Hostel 2 - MS & PhD Boys",
    collection: "users_hostel2_boys",
    icon: "🏢",
  },
  "hostel-3-bsms-girls": {
    name: "Hostel 3 - BSMS Wing",
    collection: "users_hostel3_bsms_girls",
    icon: "🏘️",
  },
  "hostel-3-phd-girls": {
    name: "Hostel 3 - PhD Wing",
    collection: "users_hostel3_phd_girls",
    icon: "🏛️",
  },
}

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [error, setError] = useState("")
  const [user, setUser] = useState(null)

  const router = useRouter()
  const params = useParams()
  const hostelSlug = params.hostel as string

  const hostel = hostelInfo[hostelSlug as keyof typeof hostelInfo]

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user)
      setAuthLoading(false)

      if (user && hostel) {
        // User is signed in, check if profile exists
        try {
          const userDoc = await getDoc(doc(db, hostel.collection, user.uid))

          if (userDoc.exists()) {
            router.push(`/${hostelSlug}/browse`)
          } else {
            router.push(`/${hostelSlug}/profile/create`)
          }
        } catch (error) {
          console.error("Error checking user profile:", error)
          setError("Failed to check user profile. Please try again.")
        }
      }
    })

    return () => unsubscribe()
  }, [hostel, hostelSlug, router])

  useEffect(() => {
    if (!hostel) {
      router.push("/")
    }
  }, [hostel, router])

  const handleGoogleSignIn = async () => {
    if (!hostel) return

    setLoading(true)
    setError("")

    try {
      const provider = new GoogleAuthProvider()
      provider.addScope("email")
      provider.addScope("profile")

      await signInWithPopup(auth, provider)
      // The onAuthStateChanged listener will handle the redirect
    } catch (error: any) {
      console.error("Login error:", error)

      if (error.code === "auth/popup-closed-by-user") {
        setError("Sign-in was cancelled. Please try again.")
      } else if (error.code === "auth/popup-blocked") {
        setError("Popup was blocked. Please allow popups and try again.")
      } else {
        setError("Failed to sign in. Please try again.")
      }
    } finally {
      setLoading(false)
    }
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
              By signing in, you agree to our terms of service and privacy policy.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
