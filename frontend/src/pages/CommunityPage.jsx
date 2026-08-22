import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CommunityPostCard from '../components/community/CommunityPostCard'
import LandingHeader from '../components/landing/LandingHeader'
import { loadCommunityPosts } from '../controllers/communityController'

function CommunityPage() {
  const navigate = useNavigate()
  const [posts, setPosts] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Newest')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('globetrotter_user') || '{}')
  useEffect(() => { loadCommunityPosts().then(setPosts).finally(() => setLoading(false)) }, [])
  const visiblePosts = useMemo(() => { const result = posts.filter((post) => (filter === 'All' || post.type === filter) && `${post.title || ''} ${post.content || ''} ${post.author?.firstName || ''}`.toLowerCase().includes(search.toLowerCase())); return sort === 'Popular' ? [...result].sort((a, b) => (b.reactionCounts?.LIKE || 0) - (a.reactionCounts?.LIKE || 0)) : result }, [posts, search, filter, sort])
  const signOut = () => { localStorage.removeItem('globetrotter_token'); localStorage.removeItem('globetrotter_user'); navigate('/login') }

  return <main className="min-h-screen bg-paper text-ink"><LandingHeader user={user} onSignOut={signOut} /><section className="mx-auto max-w-[1100px] px-6 pb-16 pt-10 md:px-10 md:pt-14"><div className="mb-7 border-b border-mist pb-6"><p className="mb-3 text-[11px] font-bold uppercase tracking-[2.4px] text-coral">From the community</p><h1 className="font-serif text-4xl md:text-5xl">Stories from the <em>road.</em></h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted">A place to share the routes, rituals, and small discoveries that made a journey yours.</p></div><div className="flex flex-col gap-3 border-b border-mist pb-4 sm:flex-row"><label className="flex-1"><span className="sr-only">Search community posts</span><input className="border border-mist bg-white px-3 py-2 font-sans text-xs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search stories..." /></label><select className="border border-mist bg-white px-3 py-2 text-xs font-bold text-ink" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option><option>TRIP</option><option>TIP</option></select><select className="border border-mist bg-white px-3 py-2 text-xs font-bold text-ink" value={sort} onChange={(event) => setSort(event.target.value)}><option>Newest</option><option>Popular</option></select></div><div className="mt-2 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]"><div><div className="flex items-center justify-between py-3"><h2 className="font-serif text-2xl">Community feed</h2><span className="text-xs font-bold text-sage">{visiblePosts.length} stories</span></div>{loading ? <p className="border border-dashed border-mist px-6 py-12 text-center text-sm text-muted">Loading community stories...</p> : visiblePosts.length ? visiblePosts.map((post) => <CommunityPostCard key={post.id} post={post} />) : <div className="border border-dashed border-mist px-6 py-12 text-center text-sm text-muted">No stories match your search.</div>}</div><aside className="h-fit border border-mist bg-white p-5 lg:mt-3"><p className="mb-3 text-[10px] font-bold uppercase tracking-[1.8px] text-coral">Community note</p><h2 className="font-serif text-2xl">Every route has a story.</h2><p className="mt-3 text-sm leading-6 text-muted">Browse how other travellers plan, wander, and remember their trips.</p><Link className="mt-5 inline-block border border-ink px-4 py-3 text-xs font-bold text-ink no-underline hover:bg-mist" to="/home">Explore destinations</Link></aside></div></section></main>
}

export default CommunityPage
