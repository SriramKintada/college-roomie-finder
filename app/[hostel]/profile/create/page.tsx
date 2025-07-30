"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { onAuthStateChanged } from "firebase/auth"
import { auth } from "@/lib/firebase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"

const hostelInfo = {
  "hostel-1-bs-boys": {
    name: "Hostel 1 - BS Boys",
    collection: "users_hostel1_boys",
    allowedPrograms: ["BS"],
    gender: "Male",
  },
  "hostel-2-ms-phd-boys": {
    name: "Hostel 2 - MS & PhD Boys",
    collection: "users_hostel2_boys",
    allowedPrograms: ["MS", "PhD"],
    gender: "Male",
  },
  "hostel-3-bsms-girls": {
    name: "Hostel 3 - BSMS Wing",
    collection: "users_hostel3_bsms_girls",
    allowedPrograms: ["BSMS"],
    gender: "Female",
  },
  "hostel-3-phd-girls": {
    name: "Hostel 3 - PhD Wing",
    collection: "users_hostel3_phd_girls",
    allowedPrograms: ["PhD"],
    gender: "Female",
  },
}

const branches = ["ECS", "HSS", "Mathematics", "Physics", "Biology", "Chemistry", "Data Science"]

const clubs = [
  "Coding Club",
  "Drama Club",
  "Music Club",
  "Sports Club",
  "Photography Club",
  "Debate Club",
  "Art Club",
  "Dance Club",
  "Literature Club",
  "Entrepreneurship Club",
]

export default function ProfileCreatePage() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const router = useRouter()
  const params = useParams()
  const hostelSlug = params.hostel as string

  const [currentStep, setCurrentStep] = useState(1)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    // Step 1 - Basic Info
    name: "",
    whatsapp: "+91",
    program: "",
    yearOfStudy: "",
    branch: "",
    rollNumber: "",
    currentHostelBlock: "",
    currentRoomNumber: "",
    currentRoommateName: "",
    currentRoommateYear: "",
    lookingForChange: false,

    // Step 2 - Daily Routine
    wakeUpTime: "",
    sleepTime: "",
    classSchedule: "",
    studyHours: "",

    // Step 3 - Study Preferences
    studyLocation: "",
    studyStyle: "",
    projectWork: "",

    // Step 4 - Lifestyle
    cleanliness: "",
    roomOrganization: "",
    visitorFrequency: "",
    musicPreference: "",
    lightsOut: "",

    // Step 5 - Social Activities
    sportsParticipation: "",
    clubMemberships: [] as string[],
    weekendPlans: "",
    messTiming: "",
    commonRoomUsage: "",

    // Step 6 - Room Preferences
    floorLevel: "",
    roomOrientation: "",
    nearBathroom: "",
    nearCommonRoom: "",
    cornerRoom: "",

    // Step 7 - Previous Roommate
    previousRoommateName: "",
    stayDuration: "",

    // Step 8 - Additional Details
    additionalDetails: "",

    // Step 9 - Matching Priority
    matchingPriority: [
      "Daily Routine Match",
      "Same Domain of Study",
      "Study Preferences",
      "Lifestyle Compatibility",
      "Social Activities",
      "Room Location Preferences",
      "Similar Interests",
    ],
  })

  const hostel = hostelInfo[hostelSlug as keyof typeof hostelInfo]
  const totalSteps = 9
  const progress = (currentStep / totalSteps) * 100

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

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSave = async () => {
    if (!user || !hostel) return

    setSaving(true)
    try {
      const profileData = {
        ...formData,
        uid: user.uid,
        email: user.email,
        gender: hostel.gender,
        isLookingForRoommate: formData.lookingForChange,
      }

      // Call API to create profile with AI processing
      const response = await fetch("/api/profile/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profileData,
          hostelCollection: hostel.collection,
          userId: user.uid,
        }),
      })

      const result = await response.json()

      if (result.success) {
        router.push(`/${hostelSlug}/browse`)
      } else {
        throw new Error(result.error || "Failed to create profile")
      }
    } catch (error) {
      console.error("Error saving profile:", error)
      // Show error message to user
    } finally {
      setSaving(false)
    }
  }

  const getYearOptions = () => {
    if (formData.program === "BS" || formData.program === "BSMS") {
      return ["Freshman", "Sophomore", "Junior", "Senior"]
    } else if (formData.program === "MS") {
      return ["First Year", "Second Year"]
    } else if (formData.program === "PhD") {
      return ["First Year", "Second Year", "Third Year", "Fourth Year", "Fifth Year+"]
    }
    return []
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

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => updateFormData("name", e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div>
              <Label htmlFor="whatsapp">WhatsApp Number *</Label>
              <Input
                id="whatsapp"
                value={formData.whatsapp}
                onChange={(e) => updateFormData("whatsapp", e.target.value)}
                placeholder="+91XXXXXXXXXX"
                required
              />
            </div>

            <div>
              <Label>Gender</Label>
              <Input value={hostel.gender} disabled className="bg-gray-100" />
            </div>

            <div>
              <Label htmlFor="program">Program *</Label>
              <Select value={formData.program} onValueChange={(value) => updateFormData("program", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select program" />
                </SelectTrigger>
                <SelectContent>
                  {hostel.allowedPrograms.map((program) => (
                    <SelectItem key={program} value={program}>
                      {program}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.program && (
              <div>
                <Label htmlFor="year">Year of Study *</Label>
                <Select value={formData.yearOfStudy} onValueChange={(value) => updateFormData("yearOfStudy", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {getYearOptions().map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <Label htmlFor="branch">Branch/Department *</Label>
              <Select value={formData.branch} onValueChange={(value) => updateFormData("branch", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem key={branch} value={branch}>
                      {branch}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="roll">Roll Number *</Label>
              <Input
                id="roll"
                value={formData.rollNumber}
                onChange={(e) => updateFormData("rollNumber", e.target.value)}
                placeholder="Enter roll number"
                required
              />
            </div>

            <div>
              <Label htmlFor="block">Current Hostel Block *</Label>
              <Input
                id="block"
                value={formData.currentHostelBlock}
                onChange={(e) => updateFormData("currentHostelBlock", e.target.value)}
                placeholder="e.g., Block A"
                required
              />
            </div>

            <div>
              <Label htmlFor="room">Current Room Number *</Label>
              <Input
                id="room"
                value={formData.currentRoomNumber}
                onChange={(e) => updateFormData("currentRoomNumber", e.target.value)}
                placeholder="e.g., 203"
                required
              />
            </div>

            <div>
              <Label htmlFor="roommate">Current Roommate Name</Label>
              <Input
                id="roommate"
                value={formData.currentRoommateName}
                onChange={(e) => updateFormData("currentRoommateName", e.target.value)}
                placeholder="Enter roommate name (optional)"
              />
            </div>

            {formData.currentRoommateName && (
              <div>
                <Label htmlFor="roommateYear">Current Roommate Year</Label>
                <Select
                  value={formData.currentRoommateYear}
                  onValueChange={(value) => updateFormData("currentRoommateYear", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {getYearOptions().map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Switch
                id="looking"
                checked={formData.lookingForChange}
                onCheckedChange={(checked) => updateFormData("lookingForChange", checked)}
              />
              <Label htmlFor="looking">Looking for roommate change? *</Label>
            </div>
            {!formData.lookingForChange && (
              <p className="text-sm text-red-600">You must be looking for a roommate change to continue.</p>
            )}
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">Wake-up Time</Label>
              <RadioGroup value={formData.wakeUpTime} onValueChange={(value) => updateFormData("wakeUpTime", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="5-6 AM" id="wake1" />
                  <Label htmlFor="wake1">5-6 AM</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="6-7 AM" id="wake2" />
                  <Label htmlFor="wake2">6-7 AM</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="7-8 AM" id="wake3" />
                  <Label htmlFor="wake3">7-8 AM</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="After 8 AM" id="wake4" />
                  <Label htmlFor="wake4">After 8 AM</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Sleep Time</Label>
              <RadioGroup value={formData.sleepTime} onValueChange={(value) => updateFormData("sleepTime", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Before 10 PM" id="sleep1" />
                  <Label htmlFor="sleep1">Before 10 PM</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="10-11 PM" id="sleep2" />
                  <Label htmlFor="sleep2">10-11 PM</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="11-12 AM" id="sleep3" />
                  <Label htmlFor="sleep3">11-12 AM</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="After 12 AM" id="sleep4" />
                  <Label htmlFor="sleep4">After 12 AM</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Class Schedule</Label>
              <RadioGroup
                value={formData.classSchedule}
                onValueChange={(value) => updateFormData("classSchedule", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Morning" id="class1" />
                  <Label htmlFor="class1">Morning</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Afternoon" id="class2" />
                  <Label htmlFor="class2">Afternoon</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Evening" id="class3" />
                  <Label htmlFor="class3">Evening</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Flexible" id="class4" />
                  <Label htmlFor="class4">Flexible</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Study Hours</Label>
              <RadioGroup value={formData.studyHours} onValueChange={(value) => updateFormData("studyHours", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Early Morning" id="study1" />
                  <Label htmlFor="study1">Early Morning</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Afternoon" id="study2" />
                  <Label htmlFor="study2">Afternoon</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Late Night" id="study3" />
                  <Label htmlFor="study3">Late Night</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Flexible" id="study4" />
                  <Label htmlFor="study4">Flexible</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">Preferred Study Location</Label>
              <RadioGroup
                value={formData.studyLocation}
                onValueChange={(value) => updateFormData("studyLocation", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Room" id="loc1" />
                  <Label htmlFor="loc1">Room</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Library" id="loc2" />
                  <Label htmlFor="loc2">Library</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Common Room" id="loc3" />
                  <Label htmlFor="loc3">Common Room</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Reading Hall" id="loc4" />
                  <Label htmlFor="loc4">Reading Hall</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="loc5" />
                  <Label htmlFor="loc5">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Study Style</Label>
              <RadioGroup value={formData.studyStyle} onValueChange={(value) => updateFormData("studyStyle", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Complete Silence" id="style1" />
                  <Label htmlFor="style1">Complete Silence</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Light Music" id="style2" />
                  <Label htmlFor="style2">Light Music</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Group Study" id="style3" />
                  <Label htmlFor="style3">Group Study</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="style4" />
                  <Label htmlFor="style4">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Project Work</Label>
              <RadioGroup value={formData.projectWork} onValueChange={(value) => updateFormData("projectWork", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Solo" id="proj1" />
                  <Label htmlFor="proj1">Solo</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Collaborative" id="proj2" />
                  <Label htmlFor="proj2">Collaborative</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="proj3" />
                  <Label htmlFor="proj3">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">Cleanliness Level</Label>
              <RadioGroup value={formData.cleanliness} onValueChange={(value) => updateFormData("cleanliness", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Very Tidy" id="clean1" />
                  <Label htmlFor="clean1">Very Tidy</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Moderate" id="clean2" />
                  <Label htmlFor="clean2">Moderate</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Relaxed" id="clean3" />
                  <Label htmlFor="clean3">Relaxed</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="clean4" />
                  <Label htmlFor="clean4">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Room Organization</Label>
              <RadioGroup
                value={formData.roomOrganization}
                onValueChange={(value) => updateFormData("roomOrganization", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Everything in Place" id="org1" />
                  <Label htmlFor="org1">Everything in Place</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Organized Chaos" id="org2" />
                  <Label htmlFor="org2">Organized Chaos</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Flexible" id="org3" />
                  <Label htmlFor="org3">Flexible</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="org4" />
                  <Label htmlFor="org4">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Visitor Frequency</Label>
              <RadioGroup
                value={formData.visitorFrequency}
                onValueChange={(value) => updateFormData("visitorFrequency", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Rarely" id="visit1" />
                  <Label htmlFor="visit1">Rarely</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Weekends" id="visit2" />
                  <Label htmlFor="visit2">Weekends</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Often" id="visit3" />
                  <Label htmlFor="visit3">Often</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="visit4" />
                  <Label htmlFor="visit4">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Music Preference</Label>
              <RadioGroup
                value={formData.musicPreference}
                onValueChange={(value) => updateFormData("musicPreference", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Headphones Only" id="music1" />
                  <Label htmlFor="music1">Headphones Only</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Low Speaker" id="music2" />
                  <Label htmlFor="music2">Low Speaker</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="No Music" id="music3" />
                  <Label htmlFor="music3">No Music</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="music4" />
                  <Label htmlFor="music4">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Lights-Out Preference</Label>
              <RadioGroup value={formData.lightsOut} onValueChange={(value) => updateFormData("lightsOut", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Early" id="lights1" />
                  <Label htmlFor="lights1">Early</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Late" id="lights2" />
                  <Label htmlFor="lights2">Late</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="lights3" />
                  <Label htmlFor="lights3">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">Sports Participation</Label>
              <RadioGroup
                value={formData.sportsParticipation}
                onValueChange={(value) => updateFormData("sportsParticipation", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Active Athlete" id="sport1" />
                  <Label htmlFor="sport1">Active Athlete</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Casual" id="sport2" />
                  <Label htmlFor="sport2">Casual</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Not Interested" id="sport3" />
                  <Label htmlFor="sport3">Not Interested</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="sport4" />
                  <Label htmlFor="sport4">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Club Memberships</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {clubs.map((club) => (
                  <div key={club} className="flex items-center space-x-2">
                    <Checkbox
                      id={club}
                      checked={formData.clubMemberships.includes(club)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          updateFormData("clubMemberships", [...formData.clubMemberships, club])
                        } else {
                          updateFormData(
                            "clubMemberships",
                            formData.clubMemberships.filter((c) => c !== club),
                          )
                        }
                      }}
                    />
                    <Label htmlFor={club} className="text-sm">
                      {club}
                    </Label>
                  </div>
                ))}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="none"
                    checked={formData.clubMemberships.includes("None")}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        updateFormData("clubMemberships", ["None"])
                      } else {
                        updateFormData("clubMemberships", [])
                      }
                    }}
                  />
                  <Label htmlFor="none" className="text-sm">
                    None
                  </Label>
                </div>
              </div>
            </div>

            <div>
              <Label className="text-base font-medium">Weekend Plans</Label>
              <RadioGroup
                value={formData.weekendPlans}
                onValueChange={(value) => updateFormData("weekendPlans", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Stay In Hostel" id="weekend1" />
                  <Label htmlFor="weekend1">Stay In Hostel</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Go Home" id="weekend2" />
                  <Label htmlFor="weekend2">Go Home</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Explore City" id="weekend3" />
                  <Label htmlFor="weekend3">Explore City</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="weekend4" />
                  <Label htmlFor="weekend4">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Mess Timing</Label>
              <RadioGroup value={formData.messTiming} onValueChange={(value) => updateFormData("messTiming", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Early Batch" id="mess1" />
                  <Label htmlFor="mess1">Early Batch</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Regular" id="mess2" />
                  <Label htmlFor="mess2">Regular</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Late Batch" id="mess3" />
                  <Label htmlFor="mess3">Late Batch</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="mess4" />
                  <Label htmlFor="mess4">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Common Room Usage</Label>
              <RadioGroup
                value={formData.commonRoomUsage}
                onValueChange={(value) => updateFormData("commonRoomUsage", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Frequently" id="common1" />
                  <Label htmlFor="common1">Frequently</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Sometimes" id="common2" />
                  <Label htmlFor="common2">Sometimes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Rarely" id="common3" />
                  <Label htmlFor="common3">Rarely</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="common4" />
                  <Label htmlFor="common4">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        )

      case 6:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-medium">Floor Level</Label>
              <RadioGroup value={formData.floorLevel} onValueChange={(value) => updateFormData("floorLevel", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Ground" id="floor1" />
                  <Label htmlFor="floor1">Ground</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="1st" id="floor2" />
                  <Label htmlFor="floor2">1st</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="2nd" id="floor3" />
                  <Label htmlFor="floor3">2nd</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="3rd" id="floor4" />
                  <Label htmlFor="floor4">3rd</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Any" id="floor5" />
                  <Label htmlFor="floor5">Any</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Room Orientation</Label>
              <RadioGroup
                value={formData.roomOrientation}
                onValueChange={(value) => updateFormData("roomOrientation", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="East" id="orient1" />
                  <Label htmlFor="orient1">East</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="West" id="orient2" />
                  <Label htmlFor="orient2">West</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="North" id="orient3" />
                  <Label htmlFor="orient3">North</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="South" id="orient4" />
                  <Label htmlFor="orient4">South</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Any" id="orient5" />
                  <Label htmlFor="orient5">Any</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Near Bathroom</Label>
              <RadioGroup
                value={formData.nearBathroom}
                onValueChange={(value) => updateFormData("nearBathroom", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Yes" id="bath1" />
                  <Label htmlFor="bath1">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="No" id="bath2" />
                  <Label htmlFor="bath2">No</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="bath3" />
                  <Label htmlFor="bath3">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Near Common Room</Label>
              <RadioGroup
                value={formData.nearCommonRoom}
                onValueChange={(value) => updateFormData("nearCommonRoom", value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Yes" id="near1" />
                  <Label htmlFor="near1">Yes</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="No" id="near2" />
                  <Label htmlFor="near2">No</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="near3" />
                  <Label htmlFor="near3">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label className="text-base font-medium">Corner Room</Label>
              <RadioGroup value={formData.cornerRoom} onValueChange={(value) => updateFormData("cornerRoom", value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Prefer" id="corner1" />
                  <Label htmlFor="corner1">Prefer</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Avoid" id="corner2" />
                  <Label htmlFor="corner2">Avoid</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="Doesn't Matter" id="corner3" />
                  <Label htmlFor="corner3">{"Doesn't Matter"}</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
        )

      case 7:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="prevRoommate">Previous Roommate Name</Label>
              <Input
                id="prevRoommate"
                value={formData.previousRoommateName}
                onChange={(e) => updateFormData("previousRoommateName", e.target.value)}
                placeholder="Enter previous roommate name (optional)"
              />
            </div>

            <div>
              <Label htmlFor="duration">Stay Duration</Label>
              <Input
                id="duration"
                value={formData.stayDuration}
                onChange={(e) => updateFormData("stayDuration", e.target.value)}
                placeholder="e.g., Aug 2023 - Dec 2023"
              />
            </div>
          </div>
        )

      case 8:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="additional">Tell us more about yourself</Label>
              <Textarea
                id="additional"
                value={formData.additionalDetails}
                onChange={(e) => updateFormData("additionalDetails", e.target.value)}
                placeholder="Describe your interests, hobbies, personality, or what you're looking for in a roommate. For example: 'I'm into entrepreneurship and looking for someone who's also building projects' or 'I love late-night philosophical discussions' or 'I'm preparing for competitive exams and need a focused environment'"
                maxLength={500}
                rows={6}
              />
              <p className="text-sm text-gray-500 mt-1">{formData.additionalDetails.length}/500 characters</p>
              <p className="text-sm text-blue-600 mt-2">
                These details will be used for AI-powered compatibility matching
              </p>
            </div>
          </div>
        )

      case 9:
        return (
          <div className="space-y-4">
            <div>
              <Label className="text-base font-medium">Matching Priority</Label>
              <p className="text-sm text-gray-600 mb-4">
                Drag and drop to reorder your priorities (1 = highest priority)
              </p>
              <div className="space-y-2">
                {formData.matchingPriority.map((priority, index) => (
                  <div key={priority} className="flex items-center p-3 bg-gray-50 rounded-lg border cursor-move">
                    <span className="font-medium text-indigo-600 mr-3">{index + 1}.</span>
                    <span>{priority}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return (
          formData.name &&
          formData.whatsapp &&
          formData.program &&
          formData.yearOfStudy &&
          formData.branch &&
          formData.rollNumber &&
          formData.currentHostelBlock &&
          formData.currentRoomNumber &&
          formData.lookingForChange
        )
      case 2:
        return formData.wakeUpTime && formData.sleepTime && formData.classSchedule && formData.studyHours
      case 3:
        return formData.studyLocation && formData.studyStyle && formData.projectWork
      case 4:
        return (
          formData.cleanliness &&
          formData.roomOrganization &&
          formData.visitorFrequency &&
          formData.musicPreference &&
          formData.lightsOut
        )
      case 5:
        return formData.sportsParticipation && formData.weekendPlans && formData.messTiming && formData.commonRoomUsage
      case 6:
        return (
          formData.floorLevel &&
          formData.roomOrientation &&
          formData.nearBathroom &&
          formData.nearCommonRoom &&
          formData.cornerRoom
        )
      case 7:
        return true // Optional fields
      case 8:
        return formData.additionalDetails.length > 0
      case 9:
        return true
      default:
        return false
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Create Profile</CardTitle>
                <CardDescription>
                  Step {currentStep} of {totalSteps} - {hostel?.name}
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">Progress</div>
                <div className="text-lg font-semibold">{Math.round(progress)}%</div>
              </div>
            </div>
            <Progress value={progress} className="mt-4" />
          </CardHeader>

          <CardContent>
            {renderStep()}

            <div className="flex justify-between mt-8">
              <Button variant="outline" onClick={prevStep} disabled={currentStep === 1}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              {currentStep < totalSteps ? (
                <Button onClick={nextStep} disabled={!canProceed()}>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={handleSave} disabled={!canProceed() || saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Complete Profile"
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
