import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PlaceSuggestionCard from '../components/trips/PlaceSuggestionCard'
import { demoCities } from '../controllers/landingController'
import { createTrip } from '../controllers/tripController'
import api from '../services/api'

function CreateTripPage() {
  const navigate = useNavigate()
  const [cities, setCities] = useState(demoCities)
  const [selectedCity, setSelectedCity] = useState(null)
  const [form, setForm] = useState({ name: '', startDate: '', endDate: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { api.get('/cities').then(({ data }) => { if (Array.isArray(data) && data.length) setCities(data) }).catch(() => {}) }, [])
  const update = (event) => { const { name, value } = event.target; setForm((current) => ({ ...current, [name]: value })) }
  const submit = async (event) => {
    event.preventDefault(); setError(''); setLoading(true)
    try { const trip = await createTrip({ ...form, description: selectedCity ? `A trip to ${selectedCity.name}, ${selectedCity.country}.` : '' , cityId: selectedCity?.id }); navigate(`/trips/${trip.id}/itinerary`) } catch (requestError) { setError(requestError.response?.data?.error || 'Unable to create this trip right now.') } finally { setLoading(false) }
  }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between border-b border-mist px-6 py-5 md:px-10"><Link className="font-serif text-xl font-bold tracking-tight" to="/home">Globe<span className="text-coral">Trotter</span></Link><Link className="text-xs font-bold text-sage" to="/home">Cancel</Link></header>
      <section className="mx-auto max-w-[1100px] px-6 pb-16 pt-10 md:px-10 md:pt-14"><div className="mb-10 border-b border-mist pb-5"><p className="mb-3 text-[11px] font-bold uppercase tracking-[2.4px] text-coral">Trip planner</p><h1 className="font-serif text-4xl md:text-5xl">Plan a new <em>adventure.</em></h1><p className="mt-3 text-sm text-muted">Start with the dates and a place. You can shape the details later.</p></div>
        <form onSubmit={submit}><div className="grid gap-8 border-b border-mist pb-10 md:grid-cols-[1.1fr_1fr]"><div><label className="mb-6 block text-xs font-bold text-[#53615f]">Trip name<input required name="name" value={form.name} onChange={update} placeholder="Summer in Japan" /></label><div className="grid grid-cols-1 gap-5 sm:grid-cols-2"><label className="block text-xs font-bold text-[#53615f]">Start date<input required type="date" name="startDate" value={form.startDate} onChange={update} /></label><label className="block text-xs font-bold text-[#53615f]">End date<input required type="date" name="endDate" value={form.endDate} onChange={update} placeholder="Select an end date" /></label></div></div><div className="border-l-0 border-mist md:border-l md:pl-8"><p className="mb-3 text-xs font-bold text-[#53615f]">Selected place</p><div className="flex min-h-20 items-center border border-mist bg-white p-3">{selectedCity ? <><img className="mr-3 h-14 w-20 object-cover" src={selectedCity.imageUrl} alt="" /><div><strong className="font-serif text-lg">{selectedCity.name}</strong><p className="text-xs text-sage">{selectedCity.country}</p></div><button type="button" className="ml-auto text-xs font-bold text-coral" onClick={() => setSelectedCity(null)}>Remove</button></> : <p className="text-sm text-muted">Choose a destination below</p>}</div></div></div><div className="flex items-center justify-between border-b border-mist py-5"><h2 className="font-serif text-2xl">Suggestions for places to visit</h2><span className="text-xs text-sage">{selectedCity ? '1 selected' : 'Select one'}</span></div><div className="grid grid-cols-2 gap-4 py-7 sm:grid-cols-3">{cities.slice(0, 6).map((city) => <PlaceSuggestionCard key={city.id} city={city} selected={selectedCity?.id === city.id} onSelect={() => setSelectedCity(city)} />)}</div><div className="flex flex-col items-center gap-4 border-t border-mist pt-7"><button className="w-full max-w-[320px] bg-coral px-5 py-4 text-left text-sm font-bold text-white hover:bg-coral-dark" disabled={loading}>{loading ? 'Creating trip...' : 'Create trip'} <span className="float-right text-lg">→</span></button>{error && <p className="text-sm text-[#BD4834]" role="alert">{error}</p>}</div></form>
      </section>
    </main>
  )
}

export default CreateTripPage
