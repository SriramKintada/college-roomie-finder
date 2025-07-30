import { embeddingModel, geminiPro } from "./gemini-config"
import { LRUCache } from "lru-cache"

// Cache for embeddings to avoid regenerating
const embeddingCache = new LRUCache<string, number[]>({
  max: 500, // Cache last 500 embeddings
  ttl: 1000 * 60 * 60 * 24, // 24 hour TTL
})

// Rate limiting for Gemini API
const rateLimiter = {
  requests: 0,
  resetTime: Date.now() + 60000, // 1 minute window
  maxRequests: 60, // Gemini free tier limit
}

export async function generateEmbedding(text: string): Promise<number[]> {
  if (!text || text.trim().length === 0) {
    return []
  }

  // Check cache first
  const cached = embeddingCache.get(text)
  if (cached) return cached

  // Rate limiting check
  if (Date.now() > rateLimiter.resetTime) {
    rateLimiter.requests = 0
    rateLimiter.resetTime = Date.now() + 60000
  }

  if (rateLimiter.requests >= rateLimiter.maxRequests) {
    throw new Error("Rate limit exceeded. Please try again later.")
  }

  try {
    rateLimiter.requests++
    const result = await embeddingModel.embedContent(text)
    const embedding = result.embedding.values

    // Cache the result
    embeddingCache.set(text, embedding)
    return embedding
  } catch (error) {
    console.error("Error generating embedding:", error)
    return []
  }
}

export async function extractKeywords(text: string): Promise<string[]> {
  if (!text || text.trim().length === 0) {
    return []
  }

  try {
    const keywordPrompt = `
      Analyze this student's self-description and extract 3-5 key interests, 
      personality traits, or preferences. Return as JSON array of strings.
      
      Description: "${text}"
      
      Example output: ["entrepreneurship", "night owl", "competitive programming", "philosophy"]
      
      Only return the JSON array, no other text.
    `

    const keywordResult = await geminiPro.generateContent(keywordPrompt)
    const keywordText = keywordResult.response.text().trim()

    try {
      // Try to parse as JSON
      const keywords = JSON.parse(keywordText)
      return Array.isArray(keywords) ? keywords : []
    } catch (parseError) {
      // Fallback to simple keyword extraction
      const fallbackKeywords = text.toLowerCase().match(/\b\w{4,}\b/g) || []

      return fallbackKeywords.slice(0, 5) // Limit to 5 keywords
    }
  } catch (error) {
    console.error("Error extracting keywords:", error)
    // Fallback to simple extraction
    return (
      text
        .toLowerCase()
        .match(/\b\w{4,}\b/g)
        ?.slice(0, 5) || []
    )
  }
}

export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) {
    return 0
  }

  let dotProduct = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i]
    normA += vecA[i] * vecA[i]
    normB += vecB[i] * vecB[i]
  }

  if (normA === 0 || normB === 0) return 0

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}

export function calculateKeywordOverlap(keywords1: string[], keywords2: string[]): number {
  if (!keywords1.length || !keywords2.length) return 0

  const set1 = new Set(keywords1.map((k) => k.toLowerCase()))
  const set2 = new Set(keywords2.map((k) => k.toLowerCase()))

  let overlap = 0
  for (const keyword of set1) {
    if (set2.has(keyword)) overlap++
  }

  return overlap / Math.max(set1.size, set2.size)
}

export async function findSemanticMatches(
  userEmbedding: number[],
  userKeywords: string[],
  allUsers: any[],
): Promise<Map<string, number>> {
  const semanticScores = new Map<string, number>()

  for (const otherUser of allUsers) {
    if (!otherUser.additionalDetailsEmbedding || otherUser.additionalDetailsEmbedding.length === 0) {
      semanticScores.set(otherUser.uid, 0)
      continue
    }

    // Calculate cosine similarity
    const similarity = cosineSimilarity(userEmbedding, otherUser.additionalDetailsEmbedding)

    // Bonus for matching keywords
    const keywordBonus = calculateKeywordOverlap(userKeywords, otherUser.aiExtractedKeywords || [])

    // Combined score (70% embedding similarity, 30% keyword match)
    const finalScore = similarity * 0.7 + keywordBonus * 0.3

    semanticScores.set(otherUser.uid, finalScore)
  }

  return semanticScores
}

export async function generateAIInsights(user1: any, user2: any, aiSimilarityScore: number): Promise<string[]> {
  const insights: string[] = []

  if (aiSimilarityScore > 80) {
    insights.push("🤖 AI detected very similar interests and personality")

    // Find common themes
    const commonKeywords = (user1.aiExtractedKeywords || []).filter((kw: string) =>
      (user2.aiExtractedKeywords || []).includes(kw),
    )

    if (commonKeywords.length > 0) {
      insights.push(`🎯 Both interested in: ${commonKeywords.join(", ")}`)
    }
  } else if (aiSimilarityScore > 60) {
    insights.push("🤝 AI found moderate compatibility in interests")
  } else if (aiSimilarityScore > 40) {
    insights.push("💡 Some shared interests detected by AI")
  }

  // Use Gemini to generate specific insight
  if (user1.additionalDetails && user2.additionalDetails && aiSimilarityScore > 50) {
    try {
      const insightPrompt = `
        Compare these two roommate descriptions and provide ONE specific 
        compatibility insight (max 15 words):
        
        Person 1: "${user1.additionalDetails}"
        Person 2: "${user2.additionalDetails}"
        
        Focus on what they have in common or complementary traits.
        Be specific and helpful for roommate matching.
      `

      const result = await geminiPro.generateContent(insightPrompt)
      const insight = result.response.text().trim()

      if (insight && insight.length < 150) {
        insights.push(`💡 ${insight}`)
      }
    } catch (error) {
      console.error("Failed to generate AI insight:", error)
    }
  }

  return insights
}
