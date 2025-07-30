import { GoogleGenerativeAI } from "@google/generative-ai"

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is required")
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

// For generating embeddings
export const embeddingModel = genAI.getGenerativeModel({
  model: "embedding-001",
})

// For analyzing text similarities and generating insights
export const geminiPro = genAI.getGenerativeModel({
  model: "gemini-pro",
})
