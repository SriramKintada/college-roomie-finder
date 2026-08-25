import Link from "next/link"

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white">
      <div className="container mx-auto px-4 py-16 max-w-3xl">
        <Link href="/" className="text-indigo-600 hover:underline">
          ← Back home
        </Link>
        <h1 className="text-4xl font-bold text-gray-900 mt-6 mb-2">Privacy Policy</h1>
        <p className="text-gray-500 mb-10">Last updated: August 2026</p>

        <div className="space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Who this is for</h2>
            <p>
              Roomie Finder is a roommate-matching tool built for IISER Pune hostel residents.
              Sign-up is restricted to accounts on the <code>@students.iiserpune.ac.in</code> domain.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">What we collect</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Your name and email address, from Google Sign-In.</li>
              <li>
                The profile you fill in yourself: WhatsApp number, program/year/branch, room and
                routine details, lifestyle and study preferences, and a free-text bio.
              </li>
              <li>
                An AI-generated embedding and a few keywords derived from your free-text bio, used
                only to compute compatibility scores with other students in your hostel.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">How we use it</h2>
            <p>
              Your profile is shown only to other verified students in the same hostel who are also
              looking for a roommate, together with a computed compatibility score and match reasons.
              Your WhatsApp number is shown so an interested match can contact you directly — the app
              itself does not send messages on your behalf.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Where it's stored</h2>
            <p>
              Data is stored in a Supabase (PostgreSQL) database with row-level security, so a
              student can only read their own profile and other same-hostel profiles that are
              actively looking for a roommate. Bio text is sent to Google's Gemini API solely to
              generate the compatibility embedding and keywords.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Your choices</h2>
            <p>
              You can delete your profile at any time from the Profile page, which removes your
              record from the database. Toggling "looking for roommate" off hides you from other
              students' browse results without deleting your data.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Contact</h2>
            <p>
              Questions about your data can be sent to the app maintainer via the contact details on
              your hostel's student portal.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
