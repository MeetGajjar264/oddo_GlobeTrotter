import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import LandingHeader from '../components/landing/LandingHeader'
import TripListCard from '../components/trips/TripListCard'
import { groupTripsByStatus, loadTrips } from '../controllers/tripListingController'

const sections = [['ongoing', 'Ongoing'], ['upcoming', 'Upcoming'], ['completed', 'Completed']]

function TripListingPage() {
  const [trips, setTrips] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Newest')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const user = JSON.parse(localStorage.getItem('globetrotter_user') || '{}')
  const groupedTrips = useMemo(() => groupTripsByStatus(trips.filter((trip) => `${trip.name} ${trip.description || ''}`.toLowerCase().includes(search.toLowerCase()))), [trips, search])

  useEffect(() => { loadTrips().then(setTrips).catch(() => setError('We could not load your trips. Please try again.')).finally(() => setLoading(false)) }, [])
  const visibleSections = sections.map(([key, title]) => ({ key, title, trips: sort === 'A-Z' ? [...groupedTrips[key]].sort((a, b) => (a.name || '').localeCompare(b.name || '')) : groupedTrips[key] }))

  return <main className="min-h-screen bg-paper text-ink"><LandingHeader user={user} onSignOut={() => { localStorage.removeItem('globetrotter_token'); localStorage.removeItem('globetrotter_user'); window.location.href = '/login' }} /><section className="mx-auto max-w-[1100px] px-6 pb-16 pt-10 md:px-10 md:pt-14"><div className="flex flex-col justify-between gap-5 border-b border-mist pb-7 md:flex-row md:items-end"><div><p className="mb-3 text-[11px] font-bold uppercase tracking-[2.4px] text-coral">Your journeys</p><h1 className="font-serif text-4xl md:text-5xl">All your <em>trips.</em></h1><p className="mt-3 text-sm text-muted">Keep every route, memory, and next departure close.</p></div><Link className="bg-coral px-5 py-3 text-left text-xs font-bold text-white no-underline hover:bg-coral-dark" to="/trips/new">+ &nbsp; Plan a trip</Link></div><div className="mt-7 flex flex-col gap-3 border-b border-mist pb-4 sm:flex-row"><label className="flex-1"><span className="sr-only">Search trips</span><input className="border border-mist bg-white px-3 py-2 font-sans text-xs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search trips..." /></label><button className="border border-mist px-4 py-2 text-xs font-bold text-ink">Group by</button><button className="border border-mist px-4 py-2 text-xs font-bold text-ink">Filter</button><select className="border border-mist bg-white px-3 py-2 text-xs font-bold text-ink" value={sort} onChange={(event) => setSort(event.target.value)}><option>Newest</option><option>A-Z</option></select></div>{loading && <p className="py-12 text-center text-sm text-muted">Loading your trips...</p>}{error && <p className="py-12 text-center text-sm text-[#BD4834]" role="alert">{error}</p>}{!loading && !error && <div className="space-y-9 pt-5">{visibleSections.map(({ key, title, trips: sectionTrips }) => <section key={key}><div className="mb-3 flex items-center justify-between"><h2 className="font-serif text-2xl">{title}</h2><span className="text-xs font-bold text-sage">{sectionTrips.length} {sectionTrips.length === 1 ? 'trip' : 'trips'}</span></div>{sectionTrips.length ? <div className="grid gap-4 md:grid-cols-2">{sectionTrips.map((trip) => <TripListCard key={trip.id} trip={trip} />)}</div> : <div className="border border-dashed border-mist px-5 py-7 text-sm text-muted">No {title.toLowerCase()} trips yet.</div>}</section>)}</div>}</section></main>
}

export default TripListingPage
