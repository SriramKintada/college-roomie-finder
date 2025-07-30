import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function HomePage() {
  const hostels = [
    {
      id: "hostel-1-bs-boys",
      title: "Hostel 1",
      subtitle: "BS Boys (1st-4th Year)",
      icon: "🏠",
      description: "For undergraduate male students",
    },
    {
      id: "hostel-2-ms-phd-boys",
      title: "Hostel 2",
      subtitle: "MS & PhD Boys",
      icon: "🏢",
      description: "For postgraduate male students",
    },
    {
      id: "hostel-3-bsms-girls",
      title: "Hostel 3 - BSMS Wing",
      subtitle: "BSMS Girls",
      icon: "🏘️",
      description: "For BSMS female students",
    },
    {
      id: "hostel-3-phd-girls",
      title: "Hostel 3 - PhD Wing",
      subtitle: "PhD Girls",
      icon: "🏛️",
      description: "For PhD female students",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">Find Your Perfect Roommate</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Select your hostel to continue and connect with compatible roommates
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {hostels.map((hostel) => (
            <Link key={hostel.id} href={`/${hostel.id}/verify`}>
              <Card className="h-full hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer border-2 hover:border-indigo-300">
                <CardHeader className="text-center pb-4">
                  <div className="text-6xl mb-4">{hostel.icon}</div>
                  <CardTitle className="text-2xl font-bold text-gray-900">{hostel.title}</CardTitle>
                  <CardDescription className="text-lg font-medium text-indigo-600">{hostel.subtitle}</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-600">{hostel.description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <footer className="mt-16 text-center text-gray-500">
          <div className="flex justify-center space-x-6">
            <Link href="/privacy" className="hover:text-indigo-600 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-indigo-600 transition-colors">
              Terms of Service
            </Link>
          </div>
          <p className="mt-4">© 2024 Hostel Roommate Matcher. All rights reserved.</p>
        </footer>
      </div>
    </div>
  )
}
