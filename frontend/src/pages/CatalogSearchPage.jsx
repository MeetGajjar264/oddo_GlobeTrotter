import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import LandingHeader from '../components/landing/LandingHeader'
import SearchResultCard from '../components/catalog/SearchResultCard'
import { loadCatalog } from '../controllers/catalogController'

function CatalogSearchPage({ type = 'cities' }) {
  const location = useLocation()
  const navigate = useNavigate()
  const activeType = location.pathname.includes('activities') ? 'activities' : type
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Popular')
  const [loading, setLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('globetrotter_user') || '{}')

  useEffect(() => { loadCatalog(activeType).then(setItems).finally(() => setLoading(false)) }, [activeType])
  const visibleItems = useMemo(() => { const result = items.filter((item) => `${item.name} ${item.country || ''} ${item.category || ''}`.toLowerCase().includes(search.toLowerCase())); return sort === 'A-Z' ? [...result].sort((a, b) => a.name.localeCompare(b.name)) : result }, [items, search, sort])
  const signOut = () => { localStorage.removeItem('globetrotter_token'); localStorage.removeItem('globetrotter_user'); navigate('/login') }
  const title = activeType === 'activities' ? 'Find something to do.' : 'Find somewhere to go.'

  return <main className="min-h-screen bg-paper text-ink"><LandingHeader user={user} onSignOut={signOut} /><section className="mx-auto max-w-[1000px] px-6 pb-16 pt-10 md:px-10 md:pt-14"><div className="mb-7 border-b border-mist pb-6"><p className="mb-3 text-[11px] font-bold uppercase tracking-[2.4px] text-coral">Explore the world</p><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><h1 className="font-serif text-4xl md:text-5xl">{title}</h1><p className="mt-3 text-sm text-muted">Search, compare, and save inspiration for your next journey.</p></div><div className="flex border-b border-mist"><Link className={`px-1 pb-3 text-xs font-bold no-underline ${activeType === 'cities' ? 'border-b-2 border-coral text-ink' : 'text-sage'}`} to="/cities">Cities</Link><Link className={`ml-5 px-1 pb-3 text-xs font-bold no-underline ${activeType === 'activities' ? 'border-b-2 border-coral text-ink' : 'text-sage'}`} to="/activities">Activities</Link></div></div></div><div className="flex flex-col gap-3 border-b border-mist pb-4 sm:flex-row"><label className="flex-1"><span className="sr-only">Search catalog</span><input className="border border-mist bg-white px-3 py-2 font-sans text-xs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={activeType === 'activities' ? 'Search activities...' : 'Search cities...'} /></label><button className="border border-mist px-4 py-2 text-xs font-bold text-ink">Group by</button><button className="border border-mist px-4 py-2 text-xs font-bold text-ink">Filter</button><select className="border border-mist bg-white px-3 py-2 text-xs font-bold text-ink" value={sort} onChange={(event) => setSort(event.target.value)}><option>Popular</option><option>A-Z</option></select></div><div className="flex items-center justify-between py-5"><h2 className="font-serif text-2xl">Results</h2><span className="text-xs font-bold text-sage">{visibleItems.length} found</span></div>{loading ? <p className="border border-dashed border-mist px-6 py-12 text-center text-sm text-muted">Finding places for you...</p> : visibleItems.length ? <div className="space-y-3">{visibleItems.map((item) => <SearchResultCard key={item.id} item={item} type={activeType} />)}</div> : <div className="border border-dashed border-mist px-6 py-12 text-center"><h2 className="font-serif text-xl">Nothing found yet.</h2><p className="mt-2 text-sm text-muted">Try a different search or explore the full catalog.</p></div>}</section></main>
}

export default CatalogSearchPage
