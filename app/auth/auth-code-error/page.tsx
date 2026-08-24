"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function AuthCodeErrorPage() {
  return (
    <Suspense fallback={null}>
      <AuthCodeErrorContent />
    </Suspense>
  )
}

function AuthCodeErrorContent() {
  const searchParams = useSearchParams()
  const isDomainError = searchParams.get("reason") === "domain"

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Sign-in failed</CardTitle>
          <CardDescription>
            {isDomainError
              ? "Only @students.iiserpune.ac.in accounts can sign in to Roomie Finder."
              : "Something went wrong during sign-in. Please try again."}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
