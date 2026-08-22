import { Link } from 'react-router-dom'

const fallbackImage = 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900&q=80'

function TripListCard({ trip }) {
  const dates = [trip.startDate, trip.endDate].filter(Boolean).join(' to ') || 'Dates to be decided'
  return (
    <Link to={`/trips/${trip.id}/itinerary/view`} className="group grid min-h-[150px] grid-cols-[110px_1fr] gap-5 border border-mist bg-white p-3 text-left no-underline transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(24,35,42,.08)] sm:grid-cols-[180px_1fr] sm:p-4">
      <div className="h-full min-h-[120px] bg-sage-light bg-cover bg-center" style={{ backgroundImage: `url(${trip.coverPhoto || fallbackImage})` }} />
      <div className="flex min-w-0 flex-col justify-center"><div className="mb-2 flex flex-wrap items-center gap-2"><span className="bg-paper px-2 py-1 text-[10px] font-bold uppercase tracking-[1.5px] text-sage">{trip.status || 'DRAFT'}</span>{trip.role && <span className="text-[11px] font-bold uppercase tracking-[1.5px] text-coral">{trip.role}</span>}</div><h3 className="truncate font-serif text-2xl text-ink">{trip.name || 'Untitled trip'}</h3><p className="mt-2 text-xs text-muted">{dates}</p><p className="mt-3 line-clamp-2 text-sm text-sage">{trip.description || 'A journey waiting to be shaped.'}</p></div>
    </Link>
  )
}

export default TripListCard
