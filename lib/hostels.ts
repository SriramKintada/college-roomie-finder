export interface HostelInfo {
  id: string
  name: string
  subtitle: string
  icon: string
  description: string
  gender: "Male" | "Female"
  allowedPrograms: string[]
}

export const hostels: HostelInfo[] = [
  {
    id: "hostel-1-bs-boys",
    name: "Hostel 1",
    subtitle: "BS Boys (1st-4th Year)",
    icon: "🏠",
    description: "For undergraduate male students",
    gender: "Male",
    allowedPrograms: ["BS"],
  },
  {
    id: "hostel-2-ms-phd-boys",
    name: "Hostel 2",
    subtitle: "MS & PhD Boys",
    icon: "🏢",
    description: "For postgraduate male students",
    gender: "Male",
    allowedPrograms: ["MS", "PhD"],
  },
  {
    id: "hostel-3-bsms-girls",
    name: "Hostel 3 - BSMS Wing",
    subtitle: "BSMS Girls",
    icon: "🏘️",
    description: "For BSMS female students",
    gender: "Female",
    allowedPrograms: ["BSMS"],
  },
  {
    id: "hostel-3-phd-girls",
    name: "Hostel 3 - PhD Wing",
    subtitle: "PhD Girls",
    icon: "🏛️",
    description: "For PhD female students",
    gender: "Female",
    allowedPrograms: ["PhD"],
  },
]

export const hostelMap: Record<string, HostelInfo> = Object.fromEntries(hostels.map((h) => [h.id, h]))

export function getHostel(slug: string | undefined | null): HostelInfo | undefined {
  if (!slug) return undefined
  return hostelMap[slug]
}
