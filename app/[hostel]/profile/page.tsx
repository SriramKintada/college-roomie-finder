"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth, db } from "@/lib/firebase"
import { doc, getDoc, updateDoc, deleteDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Trash2, Loader2 } from "lucide-react"
import Link from "next/link"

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

interface UserProfile {
  uid: string
  name: string
  whatsapp: string
  program: string
  yearOfStudy: string
  branch: string
  rollNumber: string
  currentHostelBlock: string
  currentRoomNumber: string
  currentRoommateName?: string
  currentRoommateYear?: string
  isLookingForRoommate: boolean
  wakeUpTime: string
  sleepTime: string
  classSchedule: string
  studyHours: string
  studyLocation: string
  studyStyle: string
  projectWork: string
  cleanliness: string
  roomOrganization: string
  visitorFrequency: string
  musicPreference: string
  lightsOut: string
  sportsParticipation: string
  clubMemberships: string[]
  weekendPlans: string
  messTiming: string
  commonRoomUsage: string
  floorLevel: string
  roomOrientation: string
  nearBathroom: string
  nearCommonRoom: string
  cornerRoom: string
  previousRoommateName?: string
  stayDuration?: string
  additionalDetails: string
  matchingPriority: string[]
  createdAt: any
  lastActive: any
}

export default function ProfilePage() {
  const [user, loading] = useAuthState(auth)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const router = useRouter()
  const params = useParams()
  const hostelSlug = params.hostel as string

  const hostel = hostelInfo[hostelSlug as keyof typeof hostelInfo]

  useEffect(() => {
    if (!loading && !user) {
      router.push(`/${hostelSlug}/login`)
    }
  }, [user, loading, router, hostelSlug])

  useEffect(() => {
    if (!hostel) {
      router.push("/")
    }
  }, [hostel, router])

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user || !hostel) return

      try {
        const userDoc = await getDoc(doc(db, hostel.collection, user.uid))
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile)
        } else {
          router.push(`/${hostelSlug}/profile/create`)
        }
      } catch (error) {
        console.error("Error fetching profile:", error)
      } finally {
        setLoadingProfile(false)
      }
    }

    fetchProfile()
  }, [user, hostel, router, hostelSlug])

  const toggleLookingStatus = async () => {
    if (!user || !hostel || !profile) return

    setUpdating(true)
    try {
      const newStatus = !profile.isLookingForRoommate
      await updateDoc(doc(db, hostel.collection, user.uid), {
        isLookingForRoommate: newStatus,
        lastActive: new Date(),
      })
      setProfile({ ...profile, isLookingForRoommate: newStatus })
    } catch (error) {
      console.error("Error updating status:", error)
    } finally {
      setUpdating(false)
    }
  }

  const deleteProfile = async () => {
    if (!user || !hostel || !confirm("Are you sure you want to delete your profile? This action cannot be undone."))
      return

    setDeleting(true)
    try {
      await deleteDoc(doc(db, hostel.collection, user.uid))
      router.push("/")
    } catch (error) {
      console.error("Error deleting profile:", error)
    } finally {
      setDeleting(false)
    }
  }

  if (loading || loadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  if (!user || !hostel || !profile) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/${hostelSlug}/browse`}>
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Browse
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
                <p className="text-sm text-gray-600">{hostel.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="looking"
                  checked={profile.isLookingForRoommate}
                  onCheckedChange={toggleLookingStatus}
                  disabled={updating}
                />
                <Label htmlFor="looking">{profile.isLookingForRoommate ? "Looking for Roommate" : "Not Looking"}</Label>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Your personal and academic details</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Name</Label>
                <p className="text-base">{profile.name}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">WhatsApp</Label>
                <p className="text-base">{profile.whatsapp}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Program</Label>
                <p className="text-base">{profile.program}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Year of Study</Label>
                <p className="text-base">{profile.yearOfStudy}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Branch</Label>
                <p className="text-base">{profile.branch}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Roll Number</Label>
                <p className="text-base">{profile.rollNumber}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Current Room</Label>
                <p className="text-base">
                  {profile.currentHostelBlock}, Room {profile.currentRoomNumber}
                </p>
              </div>
              {profile.currentRoommateName && (
                <div>
                  <Label className="text-sm font-medium text-gray-500">Current Roommate</Label>
                  <p className="text-base">
                    {profile.currentRoommateName} ({profile.currentRoommateYear})
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Daily Routine */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Daily Routine</CardTitle>
                <CardDescription>Your daily schedule and habits</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Wake-up Time</Label>
                <p className="text-base">{profile.wakeUpTime}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Sleep Time</Label>
                <p className="text-base">{profile.sleepTime}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Class Schedule</Label>
                <p className="text-base">{profile.classSchedule}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Study Hours</Label>
                <p className="text-base">{profile.studyHours}</p>
              </div>
            </CardContent>
          </Card>

          {/* Study Preferences */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Study Preferences</CardTitle>
                <CardDescription>How you like to study and work</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </CardHeader>
            <CardContent className="grid md:grid-cols-3 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Study Location</Label>
                <p className="text-base">{profile.studyLocation}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Study Style</Label>
                <p className="text-base">{profile.studyStyle}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Project Work</Label>
                <p className="text-base">{profile.projectWork}</p>
              </div>
            </CardContent>
          </Card>

          {/* Lifestyle */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Lifestyle</CardTitle>
                <CardDescription>Your living preferences and habits</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Cleanliness Level</Label>
                <p className="text-base">{profile.cleanliness}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Room Organization</Label>
                <p className="text-base">{profile.roomOrganization}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Visitor Frequency</Label>
                <p className="text-base">{profile.visitorFrequency}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Music Preference</Label>
                <p className="text-base">{profile.musicPreference}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Lights-Out</Label>
                <p className="text-base">{profile.lightsOut}</p>
              </div>
            </CardContent>
          </Card>

          {/* Social Activities */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Social Activities</CardTitle>
                <CardDescription>Your social preferences and activities</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">Sports Participation</Label>
                  <p className="text-base">{profile.sportsParticipation}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Weekend Plans</Label>
                  <p className="text-base">{profile.weekendPlans}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Mess Timing</Label>
                  <p className="text-base">{profile.messTiming}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Common Room Usage</Label>
                  <p className="text-base">{profile.commonRoomUsage}</p>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Club Memberships</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.clubMemberships.map((club, index) => (
                    <Badge key={index} variant="secondary">
                      {club}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Room Preferences */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Room Preferences</CardTitle>
                <CardDescription>Your ideal room setup and location</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Floor Level</Label>
                <p className="text-base">{profile.floorLevel}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Room Orientation</Label>
                <p className="text-base">{profile.roomOrientation}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Near Bathroom</Label>
                <p className="text-base">{profile.nearBathroom}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Near Common Room</Label>
                <p className="text-base">{profile.nearCommonRoom}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Corner Room</Label>
                <p className="text-base">{profile.cornerRoom}</p>
              </div>
            </CardContent>
          </Card>

          {/* Additional Details */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>About Me</CardTitle>
                <CardDescription>Additional details for AI matching</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </CardHeader>
            <CardContent>
              <p className="text-base leading-relaxed">
                {profile.additionalDetails || "No additional details provided."}
              </p>
            </CardContent>
          </Card>

          {/* Matching Priority */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Matching Priority</CardTitle>
                <CardDescription>Your preference order for roommate matching</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {profile.matchingPriority.map((priority, index) => (
                  <div key={priority} className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-indigo-600 mr-3">{index + 1}.</span>
                    <span>{priority}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="text-red-600">Danger Zone</CardTitle>
              <CardDescription>Irreversible actions</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="destructive" onClick={deleteProfile} disabled={deleting}>
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete Profile
                  </>
                )}
              </Button>
              <p className="text-sm text-gray-500 mt-2">
                This will permanently delete your profile and remove you from all searches.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
