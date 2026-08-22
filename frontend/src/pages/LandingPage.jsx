import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DestinationCard from '../components/landing/DestinationCard'
import LandingHeader from '../components/landing/LandingHeader'
import TripCard from '../components/landing/TripCard'
import { demoCities, loadLandingData } from '../controllers/landingController'
import api from '../services/api'

function LandingPage() {
  const navigate = useNavigate()
  const [cities, setCities] = useState(demoCities)
  const [trips, setTrips] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Popular')
  const [message, setMessage] = useState('')
  const user = JSON.parse(localStorage.getItem('globetrotter_user') || '{}')

  useEffect(() => { loadLandingData(api).then(({ cities: loadedCities, trips: loadedTrips }) => { setCities(loadedCities); setTrips(loadedTrips) }) }, [])
  const visibleCities = cities.filter((city) => `${city.name} ${city.country}`.toLowerCase().includes(search.toLowerCase()))
  const shownCities = sort === 'A-Z' ? [...visibleCities].sort((a, b) => a.name.localeCompare(b.name)) : visibleCities
  const signOut = () => { localStorage.removeItem('globetrotter_token'); localStorage.removeItem('globetrotter_user'); navigate('/login') }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <LandingHeader user={user} onSignOut={signOut} />
      <section className="mx-auto max-w-[1440px] px-6 pb-9 pt-10 md:px-10 md:pt-14"><div className="relative flex min-h-[280px] items-end overflow-hidden bg-ink p-7 md:min-h-[360px] md:p-12"><img className="absolute inset-0 h-full w-full object-cover opacity-65" src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1600&q=85" alt="Mountain road leading toward a distant landscape" /><div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/35 to-transparent" /><div className="relative max-w-xl text-paper"><p className="mb-4 text-[11px] font-bold uppercase tracking-[2.4px] text-coral">Your next chapter</p><h1 className="font-serif text-4xl leading-none md:text-6xl">The world is waiting<br /><em>for your version of it.</em></h1><p className="mt-5 max-w-md text-sm leading-6 text-sage-light">Find a place that calls to you, then turn the feeling into a plan.</p></div></div></section>
      <section id="explore" className="mx-auto max-w-[1440px] px-6 md:px-10"><div className="flex flex-col gap-3 border-b border-mist pb-4 md:flex-row md:items-center"><label className="flex-1"><span className="sr-only">Search destinations</span><input className="border border-mist bg-white px-3 py-2 font-sans text-xs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search destinations..." /></label><div className="flex gap-2"><button className="border border-mist px-4 py-2 text-xs font-bold text-ink">Group by</button><button className="border border-mist px-4 py-2 text-xs font-bold text-ink">Filter</button><select className="border border-mist bg-white px-3 py-2 text-xs font-bold text-ink" value={sort} onChange={(event) => setSort(event.target.value)}><option>Popular</option><option>A-Z</option></select></div></div><div className="flex items-center justify-between border-b border-mist py-5"><h2 className="font-serif text-2xl">Top regional selections</h2><button className="text-xs font-bold text-coral" onClick={() => setSearch('')}>View all →</button></div><div className="grid grid-cols-2 gap-3 py-6 sm:grid-cols-3 md:grid-cols-5 md:gap-5">{shownCities.slice(0, 5).map((city) => <DestinationCard key={city.id} city={city} fallbackImage={demoCities[0].imageUrl} onSelect={() => setMessage(`${city.name} added to your inspiration list.`)} />)}</div></section>
      <section id="trips" className="mx-auto max-w-[1440px] px-6 pb-14 md:px-10"><div className="flex items-center justify-between border-b border-mist py-5"><h2 className="font-serif text-2xl">Previous trips</h2><button className="border border-ink bg-ink px-4 py-3 text-xs font-bold text-paper" onClick={() => navigate('/trips/new')}>+ &nbsp; Plan a trip</button></div><div className="grid gap-5 py-6 sm:grid-cols-2 lg:grid-cols-4">{trips.length ? trips.map((trip) => <TripCard key={trip.id} trip={trip} fallbackImage={demoCities[0].imageUrl} />) : <div className="col-span-full border border-dashed border-mist px-6 py-10 text-center"><h3 className="font-serif text-xl">Your next trip starts here.</h3><p className="mt-2 text-sm text-muted">Save a destination or create a plan to see it here.</p></div>}</div>{message && <p className="text-center text-sm text-[#4D7763]">{message}</p>}</section>
    </main>
  )
}

export default LandingPage
