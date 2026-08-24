import Link from "next/link"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white">
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <Link href="/" className="text-indigo-600 hover:underline">
          ← Back home
        </Link>
        <h1 className="text-4xl font-bold text-gray-900 mt-6 mb-2">Terms of Service</h1>
        <p className="text-gray-500 mb-10">Last updated: August 2026</p>

        <div className="space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Eligibility</h2>
            <p>
              Roomie Finder is for current IISER Pune hostel residents with a valid
              <code> @students.iiserpune.ac.in</code> email address. By signing in, you confirm you
              meet the eligibility requirements shown for the hostel you select.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Your responsibilities</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Provide accurate information in your profile.</li>
              <li>Use contact details shared through the app respectfully and only for genuine roommate discussions.</li>
              <li>Don't attempt to access, scrape, or share another student's profile data outside the app.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">No guarantee of a match</h2>
            <p>
              Compatibility scores are generated automatically from the information you provide and
              are a suggestion, not a guarantee of a good match. Final roommate decisions and
              approvals remain subject to your hostel's own rules and administration.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Availability</h2>
            <p>
              This is a student-built tool provided as-is, without warranty, and may change or go
              offline without notice.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Account removal</h2>
            <p>
              You can delete your profile at any time from the Profile page. We may remove accounts
              that violate these terms or misuse other students' contact information.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
