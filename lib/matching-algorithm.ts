export interface MatchResult {
  userId: string
  name: string
  yearOfStudy: string
  branch: string
  whatsapp: string
  currentHostelBlock: string
  currentRoomNumber: string
  additionalDetails: string
  overallScore: number
  breakdownScores: {
    dailyRoutine: number
    studyPreferences: number
    lifestyle: number
    socialActivities: number
    roomLocation: number
    sameDomain: number
  }
  matchReasons: string[]
  conflictPoints: string[]
}

export function getUserPriorityWeights(priorities: string[]): Record<string, number> {
  const weights: Record<string, number> = {}
  const maxWeight = 7

  priorities.forEach((priority, index) => {
    const weight = maxWeight - index

    switch (priority) {
      case "Daily Routine Match":
        weights.dailyRoutine = weight
        break
      case "Same Domain of Study":
        weights.sameDomain = weight
        break
      case "Study Preferences":
        weights.studyPreferences = weight
        break
      case "Lifestyle Compatibility":
        weights.lifestyle = weight
        break
      case "Social Activities":
        weights.socialActivities = weight
        break
      case "Room Location Preferences":
        weights.roomLocation = weight
        break
    }
  })

  return weights
}

function isAdjacentTimeSlot(time1: string, time2: string): boolean {
  const timeOrder = [
    "Before 10 PM",
    "10-11 PM",
    "11-12 AM",
    "After 12 AM", // Sleep times
    "5-6 AM",
    "6-7 AM",
    "7-8 AM",
    "After 8 AM", // Wake times
  ]

  const index1 = timeOrder.indexOf(time1)
  const index2 = timeOrder.indexOf(time2)

  if (index1 === -1 || index2 === -1) return false

  return Math.abs(index1 - index2) === 1
}

function calculateDailyRoutineMatch(user1: any, user2: any): number {
  let score = 0
  let totalFactors = 0

  // Wake up time (40% of daily routine score)
  if (user1.wakeUpTime === user2.wakeUpTime) {
    score += 40
  } else if (isAdjacentTimeSlot(user1.wakeUpTime, user2.wakeUpTime)) {
    score += 20
  }
  totalFactors += 40

  // Sleep time (40% of daily routine score)
  if (user1.sleepTime === user2.sleepTime) {
    score += 40
  } else if (isAdjacentTimeSlot(user1.sleepTime, user2.sleepTime)) {
    score += 20
  }
  totalFactors += 40

  // Class schedule (20% of daily routine score)
  if (
    user1.classSchedule === user2.classSchedule ||
    user1.classSchedule === "Flexible" ||
    user2.classSchedule === "Flexible"
  ) {
    score += 20
  }
  totalFactors += 20

  return totalFactors > 0 ? (score / totalFactors) * 100 : 0
}

function calculateStudyMatch(user1: any, user2: any): number {
  let score = 0
  let totalFactors = 0

  // Study location
  if (
    user1.studyLocation === user2.studyLocation ||
    user1.studyLocation === "Doesn't Matter" ||
    user2.studyLocation === "Doesn't Matter"
  ) {
    score += 33
  }
  totalFactors += 33

  // Study style
  if (
    user1.studyStyle === user2.studyStyle ||
    user1.studyStyle === "Doesn't Matter" ||
    user2.studyStyle === "Doesn't Matter"
  ) {
    score += 33
  }
  totalFactors += 33

  // Project work
  if (
    user1.projectWork === user2.projectWork ||
    user1.projectWork === "Doesn't Matter" ||
    user2.projectWork === "Doesn't Matter"
  ) {
    score += 34
  }
  totalFactors += 34

  return totalFactors > 0 ? (score / totalFactors) * 100 : 0
}

function calculateLifestyleMatch(user1: any, user2: any): number {
  let score = 0
  let totalFactors = 0

  // Cleanliness (most important)
  if (user1.cleanliness === user2.cleanliness) {
    score += 30
  } else if (user1.cleanliness === "Doesn't Matter" || user2.cleanliness === "Doesn't Matter") {
    score += 15
  }
  totalFactors += 30

  // Room organization
  if (
    user1.roomOrganization === user2.roomOrganization ||
    user1.roomOrganization === "Doesn't Matter" ||
    user2.roomOrganization === "Doesn't Matter"
  ) {
    score += 25
  }
  totalFactors += 25

  // Music preference
  if (
    user1.musicPreference === user2.musicPreference ||
    user1.musicPreference === "Doesn't Matter" ||
    user2.musicPreference === "Doesn't Matter"
  ) {
    score += 25
  }
  totalFactors += 25

  // Visitor frequency
  if (
    user1.visitorFrequency === user2.visitorFrequency ||
    user1.visitorFrequency === "Doesn't Matter" ||
    user2.visitorFrequency === "Doesn't Matter"
  ) {
    score += 20
  }
  totalFactors += 20

  return totalFactors > 0 ? (score / totalFactors) * 100 : 0
}

function calculateSocialMatch(user1: any, user2: any): number {
  let score = 0
  let totalFactors = 0

  // Sports participation
  if (
    user1.sportsParticipation === user2.sportsParticipation ||
    user1.sportsParticipation === "Doesn't Matter" ||
    user2.sportsParticipation === "Doesn't Matter"
  ) {
    score += 25
  }
  totalFactors += 25

  // Weekend plans
  if (
    user1.weekendPlans === user2.weekendPlans ||
    user1.weekendPlans === "Doesn't Matter" ||
    user2.weekendPlans === "Doesn't Matter"
  ) {
    score += 25
  }
  totalFactors += 25

  // Mess timing
  if (
    user1.messTiming === user2.messTiming ||
    user1.messTiming === "Doesn't Matter" ||
    user2.messTiming === "Doesn't Matter"
  ) {
    score += 25
  }
  totalFactors += 25

  // Common room usage
  if (
    user1.commonRoomUsage === user2.commonRoomUsage ||
    user1.commonRoomUsage === "Doesn't Matter" ||
    user2.commonRoomUsage === "Doesn't Matter"
  ) {
    score += 25
  }
  totalFactors += 25

  return totalFactors > 0 ? (score / totalFactors) * 100 : 0
}

function calculateLocationMatch(user1: any, user2: any): number {
  let score = 0
  let totalFactors = 0

  // Floor level
  if (user1.floorLevel === user2.floorLevel || user1.floorLevel === "Any" || user2.floorLevel === "Any") {
    score += 40
  }
  totalFactors += 40

  // Room orientation
  if (
    user1.roomOrientation === user2.roomOrientation ||
    user1.roomOrientation === "Any" ||
    user2.roomOrientation === "Any"
  ) {
    score += 30
  }
  totalFactors += 30

  // Near bathroom
  if (
    user1.nearBathroom === user2.nearBathroom ||
    user1.nearBathroom === "Doesn't Matter" ||
    user2.nearBathroom === "Doesn't Matter"
  ) {
    score += 30
  }
  totalFactors += 30

  return totalFactors > 0 ? (score / totalFactors) * 100 : 0
}

function generateMatchInsights(
  currentUser: any,
  candidate: any,
  breakdown: any,
): { reasons: string[]; conflicts: string[] } {
  const reasons: string[] = []
  const conflicts: string[] = []

  // Daily routine insights
  if (breakdown.dailyRoutine > 80) {
    if (currentUser.sleepTime === candidate.sleepTime) {
      reasons.push("Same sleep schedule")
    }
    if (currentUser.wakeUpTime === candidate.wakeUpTime) {
      reasons.push("Same wake-up time")
    }
  } else if (breakdown.dailyRoutine < 40) {
    if (currentUser.sleepTime !== candidate.sleepTime) {
      conflicts.push("Different sleep schedules")
    }
  }

  // Study preferences
  if (breakdown.studyPreferences > 80) {
    if (currentUser.studyStyle === candidate.studyStyle) {
      reasons.push("Similar study style")
    }
    if (currentUser.studyLocation === candidate.studyLocation) {
      reasons.push("Prefer same study location")
    }
  }

  // Lifestyle
  if (breakdown.lifestyle > 80) {
    if (currentUser.cleanliness === candidate.cleanliness) {
      reasons.push("Matching cleanliness level")
    }
  } else if (breakdown.lifestyle < 40) {
    if (
      currentUser.cleanliness !== candidate.cleanliness &&
      currentUser.cleanliness !== "Doesn't Matter" &&
      candidate.cleanliness !== "Doesn't Matter"
    ) {
      conflicts.push("Different cleanliness standards")
    }
  }

  // Social activities
  if (breakdown.socialActivities > 80) {
    if (currentUser.weekendPlans === candidate.weekendPlans) {
      reasons.push("Similar weekend plans")
    }
    if (currentUser.messTiming === candidate.messTiming) {
      reasons.push("Same mess timing")
    }
  } else if (breakdown.socialActivities < 40) {
    if (
      currentUser.sportsParticipation !== candidate.sportsParticipation &&
      currentUser.sportsParticipation !== "Doesn't Matter" &&
      candidate.sportsParticipation !== "Doesn't Matter"
    ) {
      conflicts.push("Different social activity levels")
    }
  }

  // Room location
  if (breakdown.roomLocation > 80) {
    if (currentUser.floorLevel === candidate.floorLevel && currentUser.floorLevel !== "Any") {
      reasons.push("Same floor preference")
    }
    if (currentUser.roomOrientation === candidate.roomOrientation && currentUser.roomOrientation !== "Any") {
      reasons.push("Matching room orientation preference")
    }
  } else if (breakdown.roomLocation < 40) {
    if (
      currentUser.nearBathroom !== candidate.nearBathroom &&
      currentUser.nearBathroom !== "Doesn't Matter" &&
      candidate.nearBathroom !== "Doesn't Matter"
    ) {
      conflicts.push("Different room-location preferences")
    }
  }

  // Same domain
  if (breakdown.sameDomain === 100) {
    reasons.push("Same academic branch")
  }

  return { reasons: reasons.slice(0, 5), conflicts: conflicts.slice(0, 3) }
}

export async function calculateComprehensiveMatch(currentUser: any, candidateUsers: any[]): Promise<MatchResult[]> {
  const results: MatchResult[] = []

  for (const candidate of candidateUsers) {
    const breakdown = {
      dailyRoutine: calculateDailyRoutineMatch(currentUser, candidate),
      studyPreferences: calculateStudyMatch(currentUser, candidate),
      lifestyle: calculateLifestyleMatch(currentUser, candidate),
      socialActivities: calculateSocialMatch(currentUser, candidate),
      roomLocation: calculateLocationMatch(currentUser, candidate),
      sameDomain: currentUser.branch === candidate.branch ? 100 : 0,
    }

    // Apply user's priority weights
    const weights = getUserPriorityWeights(currentUser.matchingPriority || [])

    let weightedScore = 0
    let totalWeight = 0

    for (const [category, score] of Object.entries(breakdown)) {
      const weight = weights[category] || 1
      weightedScore += score * weight
      totalWeight += weight
    }

    const overallScore = Math.round(weightedScore / totalWeight)

    // Generate match insights
    const { reasons, conflicts } = generateMatchInsights(currentUser, candidate, breakdown)

    results.push({
      userId: candidate.uid,
      name: candidate.name,
      yearOfStudy: candidate.yearOfStudy,
      branch: candidate.branch,
      whatsapp: candidate.whatsapp,
      currentHostelBlock: candidate.currentHostelBlock,
      currentRoomNumber: candidate.currentRoomNumber,
      additionalDetails: candidate.additionalDetails,
      overallScore,
      breakdownScores: breakdown,
      matchReasons: reasons,
      conflictPoints: conflicts,
    })
  }

  // Sort by overall score
  return results.sort((a, b) => b.overallScore - a.overallScore)
}
