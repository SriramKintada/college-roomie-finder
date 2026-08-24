import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { calculateComprehensiveMatch } from "@/lib/matching-algorithm"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: currentProfile, error: currentError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()

    if (currentError) {
      console.error("Error fetching current profile:", currentError)
      return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 })
    }

    if (!currentProfile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const { data: candidates, error: candidatesError } = await supabase
      .from("profiles")
      .select("*")
      .eq("hostelId", currentProfile.hostelId)
      .eq("isLookingForRoommate", true)
      .neq("id", user.id)

    if (candidatesError) {
      console.error("Error fetching candidates:", candidatesError)
      return NextResponse.json({ error: "Failed to fetch candidates" }, { status: 500 })
    }

    // matching-algorithm.ts / ai-matching.ts key everything off `.uid` - map the Postgres `id` PK onto it.
    const currentUser = { ...currentProfile, uid: currentProfile.id }
    const candidateUsers = (candidates ?? []).map((c) => ({ ...c, uid: c.id }))

    const matches = await calculateComprehensiveMatch(currentUser, candidateUsers)

    return NextResponse.json({
      currentUser: { name: currentProfile.name },
      matches,
    })
  } catch (error) {
    console.error("Matches error:", error)
    return NextResponse.json({ error: "Failed to compute matches" }, { status: 500 })
  }
}
