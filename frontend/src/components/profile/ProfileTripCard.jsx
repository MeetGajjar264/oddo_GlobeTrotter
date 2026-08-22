import { Link } from 'react-router-dom'

const fallbackImage = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700&q=80'

function ProfileTripCard({ trip }) {
  return (
    <Link to={`/trips/${trip.id}/itinerary/view`} className="group flex min-h-[190px] flex-col border border-mist bg-white p-3 text-left no-underline transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(24,35,42,.08)]"><div className="mb-3 min-h-[115px] flex-1 bg-sage-light bg-cover bg-center" style={{ backgroundImage: `url(${trip.coverPhoto || fallbackImage})` }} /><h3 className="truncate font-serif text-lg text-ink">{trip.name || 'Untitled trip'}</h3><p className="mt-1 text-[11px] font-bold uppercase tracking-[1.4px] text-sage">{trip.status || 'DRAFT'}</p><span className="mt-3 border border-mist px-3 py-2 text-center text-xs font-bold text-ink group-hover:border-coral group-hover:text-coral">View</span></Link>
  )
}

export default ProfileTripCard
