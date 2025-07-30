import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/firebase"
import { doc, setDoc } from "firebase/firestore"
import { generateEmbedding, extractKeywords } from "@/lib/ai-matching"

export async function POST(request: NextRequest) {
  try {
    const { profileData, hostelCollection, userId } = await request.json()

    // Generate embedding and extract keywords for additional details
    let embedding: number[] = []
    let extractedKeywords: string[] = []

    if (profileData.additionalDetails && profileData.additionalDetails.trim()) {
      try {
        // Generate embedding vector
        embedding = await generateEmbedding(profileData.additionalDetails)

        // Extract key themes/interests using Gemini
        extractedKeywords = await extractKeywords(profileData.additionalDetails)
      } catch (aiError) {
        console.error("AI processing error:", aiError)
        // Continue without AI features if they fail
      }
    }

    // Save to Firestore with AI data
    const userDoc = {
      ...profileData,
      additionalDetailsEmbedding: embedding,
      aiExtractedKeywords: extractedKeywords,
      createdAt: new Date(),
      lastActive: new Date(),
    }

    await setDoc(doc(db, hostelCollection, userId), userDoc)

    return NextResponse.json({
      success: true,
      aiProcessed: embedding.length > 0,
    })
  } catch (error) {
    console.error("Profile creation error:", error)
    return NextResponse.json({ error: "Failed to create profile" }, { status: 500 })
  }
}
