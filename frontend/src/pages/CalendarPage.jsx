import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CalendarGrid from '../components/calendar/CalendarGrid'
import LandingHeader from '../components/landing/LandingHeader'
import { formatMonth, loadCalendarTrips } from '../controllers/calendarController'

function CalendarPage() {
  const navigate = useNavigate()
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [trips, setTrips] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Date')
  const [loading, setLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('globetrotter_user') || '{}')
  useEffect(() => { loadCalendarTrips().then(setTrips).catch(() => setTrips([])).finally(() => setLoading(false)) }, [])
  const visibleTrips = useMemo(() => { const result = trips.filter((trip) => `${trip.name || ''} ${trip.description || ''}`.toLowerCase().includes(search.toLowerCase())); return sort === 'Name' ? [...result].sort((a, b) => (a.name || '').localeCompare(b.name || '')) : result }, [trips, search, sort])
  const moveMonth = (offset) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))
  const signOut = () => { localStorage.removeItem('globetrotter_token'); localStorage.removeItem('globetrotter_user'); navigate('/login') }

  return <main className="min-h-screen bg-paper text-ink"><LandingHeader user={user} onSignOut={signOut} /><section className="mx-auto max-w-[1100px] px-6 pb-16 pt-10 md:px-10 md:pt-14"><div className="mb-7 border-b border-mist pb-6"><p className="mb-3 text-[11px] font-bold uppercase tracking-[2.4px] text-coral">Your schedule</p><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="font-serif text-4xl md:text-5xl">Calendar <em>view.</em></h1><p className="mt-3 text-sm text-muted">See every journey and departure in one place.</p></div><span className="text-xs font-bold text-sage">{formatMonth(month)}</span></div></div><div className="mb-7 flex flex-col gap-3 border-b border-mist pb-4 sm:flex-row"><label className="flex-1"><span className="sr-only">Search trips in calendar</span><input className="border border-mist bg-white px-3 py-2 font-sans text-xs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search trips..." /></label><button className="border border-mist px-4 py-2 text-xs font-bold text-ink">Group by</button><button className="border border-mist px-4 py-2 text-xs font-bold text-ink">Filter</button><select className="border border-mist bg-white px-3 py-2 text-xs font-bold text-ink" value={sort} onChange={(event) => setSort(event.target.value)}><option>Date</option><option>Name</option></select></div>{loading ? <p className="border border-dashed border-mist px-6 py-12 text-center text-sm text-muted">Loading your calendar...</p> : <CalendarGrid month={month} trips={visibleTrips} onPrevious={() => moveMonth(-1)} onNext={() => moveMonth(1)} />}{!loading && !visibleTrips.length && <p className="mt-4 text-center text-sm text-muted">No trips match this calendar search.</p>}</section></main>
}

export default CalendarPage
