"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { onAuthStateChanged } from "firebase/auth"
import { auth, db } from "@/lib/firebase"
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Filter, User, Copy, ChevronDown, ChevronUp, Loader2 } from "lucide-react"
import { calculateComprehensiveMatch, type MatchResult } from "@/lib/matching-algorithm"

const hostelInfo = {
  "hostel-1-bs-boys": {
    name: "Hostel 1 - BS Boys",
    collection: "users_hostel1_boys",
  },
  "hostel-2-ms-phd-boys": {
    name: "Hostel 2 - MS & PhD Boys",
    collection: "users_hostel2_boys",
  },
  "hostel-3-bsms-girls": {
    name: "Hostel 3 - BSMS Wing",
    collection: "users_hostel3_bsms_girls",
  },
  "hostel-3-phd-girls": {
    name: "Hostel 3 - PhD Wing",
    collection: "users_hostel3_phd_girls",
  },
}

const branches = ["ECS", "HSS", "Mathematics", "Physics", "Biology", "Chemistry", "Data Science"]
const years = [
  "Freshman",
  "Sophomore",
  "Junior",
  "Senior",
  "First Year",
  "Second Year",
  "Third Year",
  "Fourth Year",
  "Fifth Year+",
]
const floors = ["Ground", "1st", "2nd", "3rd"]

interface UserProfile {
  uid: string
  name: string
  whatsapp: string
  program: string
  yearOfStudy: string
  branch: string
  currentHostelBlock: string
  currentRoomNumber: string
  additionalDetails: string
  additionalDetailsEmbedding?: number[]
  aiExtractedKeywords?: string[]
  wakeUpTime: string
  sleepTime: string
  studyLocation: string
  studyStyle: string
  cleanliness: string
  floorLevel: string
  matchingPriority: string[]
  isLookingForRoommate: boolean
}

export default function BrowsePage() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set())
  const [showFilters, setShowFilters] = useState(false)

  // Filter states
  const [yearFilter, setYearFilter] = useState<string[]>([])
  const [branchFilter, setBranchFilter] = useState<string[]>([])
  const [floorFilter, setFloorFilter] = useState<string[]>([])
  const [sortBy, setSortBy] = useState("match")

  const router = useRouter()
  const params = useParams()
  const hostelSlug = params.hostel as string

  const hostel = hostelInfo[hostelSlug as keyof typeof hostelInfo]

  const [matches, setMatches] = useState<MatchResult[]>([])
  const [filteredMatches, setFilteredMatches] = useState<MatchResult[]>([])

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setAuthLoading(false)

      if (!user) {
        router.push(`/${hostelSlug}/login`)
      }
    })

    return () => unsubscribe()
  }, [router, hostelSlug])

  useEffect(() => {
    if (!hostel) {
      router.push("/")
    }
  }, [hostel, router])

  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!user || !hostel) return

      try {
        const userDoc = await getDoc(doc(db, hostel.collection, user.uid))
        if (userDoc.exists()) {
          setCurrentUser(userDoc.data() as UserProfile)
        } else {
          router.push(`/${hostelSlug}/profile/create`)
        }
      } catch (error) {
        console.error("Error fetching current user:", error)
      }
    }

    if (user && hostel) {
      fetchCurrentUser()
    }
  }, [user, hostel, router, hostelSlug])

  useEffect(() => {
    const fetchUsers = async () => {
      if (!user || !hostel || !currentUser) return

      setLoadingUsers(true)
      try {
        const q = query(collection(db, hostel.collection), where("isLookingForRoommate", "==", true))
        const querySnapshot = await getDocs(q)
        const usersList: UserProfile[] = []

        querySnapshot.forEach((doc) => {
          if (doc.id !== user.uid) {
            usersList.push(doc.data() as UserProfile)
          }
        })

        // Calculate comprehensive matches using AI
        const matchResults = await calculateComprehensiveMatch(currentUser, usersList)
        setMatches(matchResults)
        setFilteredMatches(matchResults)
      } catch (error) {
        console.error("Error fetching users:", error)
      } finally {
        setLoadingUsers(false)
      }
    }

    if (currentUser) {
      fetchUsers()
    }
  }, [user, hostel, currentUser])

  const applyFilters = () => {
    let filtered = [...matches]

    if (yearFilter.length > 0) {
      filtered = filtered.filter((match) => yearFilter.includes(match.yearOfStudy))
    }

    if (branchFilter.length > 0) {
      filtered = filtered.filter((match) => branchFilter.includes(match.branch))
    }

    if (floorFilter.length > 0) {
      filtered = filtered.filter((user) => floorFilter.includes(user.floorLevel))
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "match":
          return b.overallScore - a.overallScore
        case "branch":
          return a.branch.localeCompare(b.branch)
        case "year":
          return a.yearOfStudy.localeCompare(b.yearOfStudy)
        default:
          return 0
      }
    })

    setFilteredMatches(filtered)
  }

  useEffect(() => {
    applyFilters()
  }, [yearFilter, branchFilter, floorFilter, sortBy, matches])

  const toggleCardExpansion = (uid: string) => {
    const newExpanded = new Set(expandedCards)
    if (newExpanded.has(uid)) {
      newExpanded.delete(uid)
    } else {
      newExpanded.add(uid)
    }
    setExpandedCards(newExpanded)
  }

  const copyWhatsApp = (number: string) => {
    navigator.clipboard.writeText(number)
  }

  const getMatchColor = (percentage: number) => {
    if (percentage >= 80) return "bg-green-500"
    if (percentage >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user || !hostel) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{hostel.name} - Roommate Finder</h1>
              <p className="text-sm text-gray-600">{filteredMatches.length} students currently looking for roommates</p>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                  <Avatar className="w-6 h-6">
                    <AvatarFallback>{currentUser?.name?.charAt(0) || "U"}</AvatarFallback>
                  </Avatar>
                  Hi, {currentUser?.name || "User"}
                  <User className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => router.push(`/${hostelSlug}/profile`)}>
                  View My Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push(`/${hostelSlug}/profile/edit`)}>
                  Edit Profile
                </DropdownMenuItem>
                <DropdownMenuItem>Stop Looking</DropdownMenuItem>
                <Separator />
                <DropdownMenuItem onClick={() => auth.signOut()}>Logout</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <div className={`${showFilters ? "block" : "hidden"} lg:block w-full lg:w-80 space-y-6`}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Year Filter */}
                <div>
                  <Label className="text-sm font-medium">Year of Study</Label>
                  <div className="space-y-2 mt-2">
                    {years.map((year) => (
                      <div key={year} className="flex items-center space-x-2">
                        <Checkbox
                          id={year}
                          checked={yearFilter.includes(year)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setYearFilter([...yearFilter, year])
                            } else {
                              setYearFilter(yearFilter.filter((y) => y !== year))
                            }
                          }}
                        />
                        <Label htmlFor={year} className="text-sm">
                          {year}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Branch Filter */}
                <div>
                  <Label className="text-sm font-medium">Branch</Label>
                  <div className="space-y-2 mt-2">
                    {branches.map((branch) => (
                      <div key={branch} className="flex items-center space-x-2">
                        <Checkbox
                          id={branch}
                          checked={branchFilter.includes(branch)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setBranchFilter([...branchFilter, branch])
                            } else {
                              setBranchFilter(branchFilter.filter((b) => b !== branch))
                            }
                          }}
                        />
                        <Label htmlFor={branch} className="text-sm">
                          {branch}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floor Filter */}
                <div>
                  <Label className="text-sm font-medium">Floor Preference</Label>
                  <div className="space-y-2 mt-2">
                    {floors.map((floor) => (
                      <div key={floor} className="flex items-center space-x-2">
                        <Checkbox
                          id={floor}
                          checked={floorFilter.includes(floor)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFloorFilter([...floorFilter, floor])
                            } else {
                              setFloorFilter(floorFilter.filter((f) => f !== floor))
                            }
                          }}
                        />
                        <Label htmlFor={floor} className="text-sm">
                          {floor}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sort By */}
                <div>
                  <Label className="text-sm font-medium">Sort By</Label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="match">Highest Match %</SelectItem>
                      <SelectItem value="branch">Same Branch First</SelectItem>
                      <SelectItem value="year">Same Year First</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2">
                  <Button onClick={applyFilters} className="flex-1">
                    Apply Filters
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setYearFilter([])
                      setBranchFilter([])
                      setFloorFilter([])
                      setSortBy("match")
                    }}
                  >
                    Clear All
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Mobile Filter Toggle */}
            <div className="lg:hidden mb-4">
              <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="w-full">
                <Filter className="w-4 h-4 mr-2" />
                {showFilters ? "Hide Filters" : "Show Filters"}
              </Button>
            </div>

            {/* User Cards */}
            {loadingUsers ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
            ) : filteredMatches.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-gray-500 mb-4">No roommates found matching your criteria</p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setYearFilter([])
                      setBranchFilter([])
                      setFloorFilter([])
                    }}
                  >
                    Adjust Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredMatches.map((match) => (
                  <Card key={match.userId} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      {/* Collapsed View */}
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-3">
                            <Badge className={`${getMatchColor(match.overallScore)} text-white text-lg px-3 py-1`}>
                              {match.overallScore}%
                            </Badge>
                            <div>
                              <h3 className="text-xl font-semibold">{match.name}</h3>
                              <p className="text-gray-600">
                                {match.yearOfStudy}, {match.branch}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-3">
                            {match.matchReasons.slice(0, 3).map((reason, index) => (
                              <Badge key={index} variant="secondary" className="text-green-700 bg-green-100">
                                ✓ {reason}
                              </Badge>
                            ))}
                          </div>

                          {match.aiInsights.length > 0 && (
                            <div className="mb-3">
                              <Badge variant="outline" className="text-blue-700 bg-blue-50">
                                {match.aiInsights[0]}
                              </Badge>
                            </div>
                          )}
                        </div>

                        <Button variant="outline" onClick={() => toggleCardExpansion(match.userId)}>
                          {expandedCards.has(match.userId) ? (
                            <>
                              Hide Details <ChevronUp className="w-4 h-4 ml-2" />
                            </>
                          ) : (
                            <>
                              View Details <ChevronDown className="w-4 h-4 ml-2" />
                            </>
                          )}
                        </Button>
                      </div>

                      {/* Expanded View */}
                      {expandedCards.has(match.userId) && (
                        <div className="mt-6 pt-6 border-t">
                          <div className="grid md:grid-cols-2 gap-6">
                            <div>
                              <h4 className="font-semibold mb-3">Contact & Room Info</h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">WhatsApp:</span>
                                  <span>{match.whatsapp}</span>
                                  <Button size="sm" variant="outline" onClick={() => copyWhatsApp(match.whatsapp)}>
                                    <Copy className="w-3 h-3" />
                                  </Button>
                                </div>
                                <div>
                                  <span className="font-medium">Room:</span> {match.currentHostelBlock}, Room{" "}
                                  {match.currentRoomNumber}
                                </div>
                              </div>
                            </div>

                            <div>
                              <h4 className="font-semibold mb-3">About</h4>
                              <p className="text-sm text-gray-700">
                                {match.additionalDetails || "No additional details provided."}
                              </p>
                            </div>
                          </div>

                          <div className="mt-6">
                            <h4 className="font-semibold mb-3">Compatibility Breakdown</h4>
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-sm">Sleep Schedule:</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-24 bg-gray-200 rounded-full h-2">
                                    <div
                                      className={`h-2 rounded-full ${match.breakdownScores.dailyRoutine > 70 ? "bg-green-500" : match.breakdownScores.dailyRoutine > 40 ? "bg-yellow-500" : "bg-red-500"}`}
                                      style={{ width: `${match.breakdownScores.dailyRoutine}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium">
                                    {Math.round(match.breakdownScores.dailyRoutine)}%
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-sm">Study Style:</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-24 bg-gray-200 rounded-full h-2">
                                    <div
                                      className={`h-2 rounded-full ${match.breakdownScores.studyPreferences > 70 ? "bg-green-500" : match.breakdownScores.studyPreferences > 40 ? "bg-yellow-500" : "bg-red-500"}`}
                                      style={{ width: `${match.breakdownScores.studyPreferences}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium">
                                    {Math.round(match.breakdownScores.studyPreferences)}%
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-sm">AI Interest Match:</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-24 bg-gray-200 rounded-full h-2">
                                    <div
                                      className={`h-2 rounded-full ${match.breakdownScores.aiSimilarity > 70 ? "bg-blue-500" : match.breakdownScores.aiSimilarity > 40 ? "bg-blue-300" : "bg-gray-400"}`}
                                      style={{ width: `${match.breakdownScores.aiSimilarity}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium">
                                    {Math.round(match.breakdownScores.aiSimilarity)}%
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-sm">Lifestyle:</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-24 bg-gray-200 rounded-full h-2">
                                    <div
                                      className={`h-2 rounded-full ${match.breakdownScores.lifestyle > 70 ? "bg-green-500" : match.breakdownScores.lifestyle > 40 ? "bg-yellow-500" : "bg-red-500"}`}
                                      style={{ width: `${match.breakdownScores.lifestyle}%` }}
                                    />
                                  </div>
                                  <span className="text-sm font-medium">
                                    {Math.round(match.breakdownScores.lifestyle)}%
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* All AI insights */}
                          {match.aiInsights.length > 1 && (
                            <div className="mt-6">
                              <h4 className="font-semibold mb-3">AI Compatibility Insights</h4>
                              <div className="space-y-2">
                                {match.aiInsights.map((insight, i) => (
                                  <div key={i} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                    <p className="text-sm text-blue-800">{insight}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Conflict points */}
                          {match.conflictPoints.length > 0 && (
                            <div className="mt-6">
                              <h4 className="font-semibold mb-3">Potential Conflicts</h4>
                              <div className="space-y-2">
                                {match.conflictPoints.map((conflict, i) => (
                                  <div key={i} className="bg-red-50 border border-red-200 rounded-lg p-3">
                                    <p className="text-sm text-red-800">⚠️ {conflict}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
