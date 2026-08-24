import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const ALLOWED_EMAIL_DOMAIN = "@students.iiserpune.ac.in"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/"

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.user) {
      if (!data.user.email?.endsWith(ALLOWED_EMAIL_DOMAIN)) {
        await supabase.auth.signOut()
        return NextResponse.redirect(`${origin}/auth/auth-code-error?reason=domain`)
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
