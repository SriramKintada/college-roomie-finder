"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft } from "lucide-react"

const hostelInfo = {
  "hostel-1-bs-boys": {
    name: "Hostel 1 - BS Boys",
    requirements: "You must be a BS student (1st-4th year) and male",
    icon: "🏠",
  },
  "hostel-2-ms-phd-boys": {
    name: "Hostel 2 - MS & PhD Boys",
    requirements: "You must be an MS or PhD student and male",
    icon: "🏢",
  },
  "hostel-3-bsms-girls": {
    name: "Hostel 3 - BSMS Wing",
    requirements: "You must be a BSMS student and female",
    icon: "🏘️",
  },
  "hostel-3-phd-girls": {
    name: "Hostel 3 - PhD Wing",
    requirements: "You must be a PhD student and female",
    icon: "🏛️",
  },
}

export default function VerifyPage() {
  const [confirmed, setConfirmed] = useState(false)
  const router = useRouter()
  const params = useParams()
  const hostelSlug = params.hostel as string

  const hostel = hostelInfo[hostelSlug as keyof typeof hostelInfo]

  if (!hostel) {
    router.push("/")
    return null
  }

  const handleContinue = () => {
    if (confirmed) {
      router.push(`/${hostelSlug}/login`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-6xl mb-4">{hostel.icon}</div>
          <CardTitle className="text-2xl">Verify Access</CardTitle>
          <CardDescription>Confirm you belong to {hostel.name}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <p className="text-sm font-medium text-blue-900">Hostel Requirements:</p>
            <p className="text-sm text-blue-800 mt-1">{hostel.requirements}</p>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="confirm"
              checked={confirmed}
              onCheckedChange={(checked) => setConfirmed(checked as boolean)}
            />
            <label
              htmlFor="confirm"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              I confirm I meet the above requirements
            </label>
          </div>

          <div className="space-y-3">
            <Button onClick={handleContinue} disabled={!confirmed} className="w-full">
              Continue to Login
            </Button>

            <Link href="/">
              <Button variant="outline" className="w-full bg-transparent">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Go Back
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
