import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface CompatibilityExplainerProps {
  userProfile: any
  matchProfile: any
  scores: {
    dailyRoutine: number
    studyPreferences: number
    lifestyle: number
    socialActivities: number
    roomLocation: number
    sameDomain: number
    aiSimilarity: number
  }
}

export function CompatibilityExplainer({ userProfile, matchProfile, scores }: CompatibilityExplainerProps) {
  const getExplanations = () => {
    const explanations = []

    // Daily routine explanation
    if (scores.dailyRoutine > 80) {
      explanations.push({
        category: "Sleep Schedule",
        text: "You both have very similar sleep patterns",
        icon: "🌙",
        color: "green",
      })
    } else if (scores.dailyRoutine > 60) {
      explanations.push({
        category: "Sleep Schedule",
        text: "Compatible sleep schedules with minor differences",
        icon: "🌙",
        color: "yellow",
      })
    } else if (scores.dailyRoutine < 40) {
      explanations.push({
        category: "Sleep Schedule",
        text: "Different sleep schedules - one early bird, one night owl",
        icon: "⚠️",
        color: "red",
      })
    }

    // Study preferences
    if (scores.studyPreferences > 80) {
      explanations.push({
        category: "Study Style",
        text: "Very similar study preferences and habits",
        icon: "📚",
        color: "green",
      })
    } else if (scores.studyPreferences < 40) {
      explanations.push({
        category: "Study Style",
        text: "Different study preferences may require compromise",
        icon: "⚠️",
        color: "yellow",
      })
    }

    // Lifestyle compatibility
    if (scores.lifestyle > 80) {
      explanations.push({
        category: "Lifestyle",
        text: "Very compatible living habits and cleanliness standards",
        icon: "🏠",
        color: "green",
      })
    } else if (scores.lifestyle < 40) {
      explanations.push({
        category: "Lifestyle",
        text: "Different lifestyle preferences may cause friction",
        icon: "⚠️",
        color: "red",
      })
    }

    // AI similarity explanation
    if (scores.aiSimilarity > 70) {
      const sharedInterests = findSharedKeywords(
        userProfile.aiExtractedKeywords || [],
        matchProfile.aiExtractedKeywords || [],
      )

      explanations.push({
        category: "Shared Interests",
        text:
          sharedInterests.length > 0
            ? `AI found you both enjoy: ${sharedInterests.slice(0, 3).join(", ")}`
            : "AI detected very similar interests and personality",
        icon: "🤖",
        color: "blue",
      })
    } else if (scores.aiSimilarity > 40) {
      explanations.push({
        category: "Interests",
        text: "AI found some common ground in your interests",
        icon: "🤝",
        color: "blue",
      })
    }

    // Same domain
    if (scores.sameDomain === 100) {
      explanations.push({
        category: "Academic",
        text: "Same academic branch - shared coursework and schedule",
        icon: "🎓",
        color: "green",
      })
    }

    return explanations
  }

  const findSharedKeywords = (keywords1: string[], keywords2: string[]): string[] => {
    const set1 = new Set(keywords1.map((k) => k.toLowerCase()))
    const set2 = new Set(keywords2.map((k) => k.toLowerCase()))

    return keywords1.filter((keyword) => set2.has(keyword.toLowerCase()))
  }

  const getColorClasses = (color: string) => {
    switch (color) {
      case "green":
        return "bg-green-50 border-green-200 text-green-800"
      case "yellow":
        return "bg-yellow-50 border-yellow-200 text-yellow-800"
      case "red":
        return "bg-red-50 border-red-200 text-red-800"
      case "blue":
        return "bg-blue-50 border-blue-200 text-blue-800"
      default:
        return "bg-gray-50 border-gray-200 text-gray-800"
    }
  }

  const explanations = getExplanations()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Why This Match?</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {explanations.map((exp, i) => (
          <div key={i} className={`p-3 rounded-lg border ${getColorClasses(exp.color)}`}>
            <div className="flex items-start gap-3">
              <span className="text-lg">{exp.icon}</span>
              <div>
                <div className="font-medium text-sm">{exp.category}</div>
                <p className="text-sm mt-1">{exp.text}</p>
              </div>
            </div>
          </div>
        ))}

        {explanations.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-4">No specific compatibility insights available</p>
        )}
      </CardContent>
    </Card>
  )
}
