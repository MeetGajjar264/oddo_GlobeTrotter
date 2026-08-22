import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ItinerarySection from '../components/itinerary/ItinerarySection'
import { loadItinerary } from '../controllers/itineraryController'

const fallbackSections = [
  { description: 'All the necessary information about this section.\nThis can be anything like travel, hotel or any other activity.', dateRange: '', budget: '', activities: 0 },
  { description: 'All the necessary information about this section.', dateRange: '', budget: '', activities: 0 },
  { description: 'All the necessary information about this section.', dateRange: '', budget: '', activities: 0 },
]

const normalizeSection = (section) => ({
  description: section.description || section.notes || '',
  dateRange: section.dateRange || [section.arrivalDate, section.departureDate].filter(Boolean).join(' to '),
  budget: section.budget || '',
  activities: section.activities?.length || section.itineraryActivities?.length || 0,
})

function ItineraryPage() {
  const { tripId } = useParams()
  const [sections, setSections] = useState(fallbackSections)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => { loadItinerary(tripId).then((data) => { if (data.length) setSections(data.map(normalizeSection)) }).catch(() => {}).finally(() => setLoading(false)) }, [tripId])
  const updateSection = (index, event) => { const { name, value } = event.target; setSections((current) => current.map((section, sectionIndex) => sectionIndex === index ? { ...section, [name]: value } : section)) }
  const addSection = () => { setSections((current) => [...current, { description: '', dateRange: '', budget: '', activities: 0 }]); setMessage('New section added. Add a date range and budget to continue.') }

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between border-b border-mist px-6 py-5 md:px-10"><Link className="font-serif text-xl font-bold tracking-tight" to="/home">Globe<span className="text-coral">Trotter</span></Link><Link className="text-xs font-bold text-sage" to="/home">Back to trips</Link></header>
      <section className="mx-auto max-w-[980px] px-6 pb-16 pt-10 md:px-10 md:pt-14"><div className="mb-8 border-b border-mist pb-5"><p className="mb-3 text-[11px] font-bold uppercase tracking-[2.4px] text-coral">Trip planner</p><h1 className="font-serif text-4xl md:text-5xl">Build your <em>itinerary.</em></h1><p className="mt-3 text-sm text-muted">Break your journey into sections, then fill each one with places, stays, and activities.</p></div><div className="space-y-4">{loading ? <div className="border border-mist bg-sage-light/30 px-6 py-12 text-center text-sm text-muted">Loading your itinerary...</div> : sections.map((section, index) => <ItinerarySection key={`${index}-${section.dateRange}`} section={section} index={index} onChange={updateSection} />)}</div><div className="flex flex-col items-center gap-4 pt-6"><button type="button" className="border border-ink bg-transparent px-5 py-3 text-sm font-bold text-ink hover:bg-mist" onClick={addSection}>＋ Add another section</button>{message && <p className="text-sm text-[#4D7763]" role="status">{message}</p>}</div></section>
    </main>
  )
}

export default ItineraryPage
