import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { generateEmbedding, extractKeywords } from "@/lib/ai-matching"

const ALLOWED_EMAIL_DOMAIN = "@students.iiserpune.ac.in"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || !user.email?.endsWith(ALLOWED_EMAIL_DOMAIN)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { profileData, hostelId } = await request.json()

    // Drop any client-supplied identity fields - the verified session is the only source of truth.
    const { uid: _uid, email: _email, id: _id, hostelId: _hostelId, ...restProfileData } = profileData ?? {}

    let embedding: number[] = []
    let extractedKeywords: string[] = []

    if (restProfileData.additionalDetails && restProfileData.additionalDetails.trim()) {
      try {
        embedding = await generateEmbedding(restProfileData.additionalDetails)
        extractedKeywords = await extractKeywords(restProfileData.additionalDetails)
      } catch (aiError) {
        console.error("AI processing error:", aiError)
        // Continue without AI features if they fail
      }
    }

    const row = {
      ...restProfileData,
      id: user.id,
      email: user.email,
      hostelId,
      additionalDetailsEmbedding: embedding.length > 0 ? embedding : null,
      aiExtractedKeywords: extractedKeywords,
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
    }

    const { error } = await supabase.from("profiles").upsert(row)

    if (error) {
      console.error("Supabase upsert error:", error)
      return NextResponse.json({ error: "Failed to create profile" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      aiProcessed: embedding.length > 0,
    })
  } catch (error) {
    console.error("Profile creation error:", error)
    return NextResponse.json({ error: "Failed to create profile" }, { status: 500 })
  }
}
