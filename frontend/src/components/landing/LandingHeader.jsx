import { Link } from 'react-router-dom'

function LandingHeader({ user }) {
  return (
    <header className="mx-auto flex max-w-[1440px] items-center justify-between border-b border-mist px-6 py-5 md:px-10">
      <Link className="font-serif text-xl font-bold tracking-tight no-underline" to="/home">Globe<span className="text-coral">Trotter</span></Link>
      <nav className="hidden items-center gap-8 text-xs font-bold text-sage md:flex"><Link className="text-ink" to="/cities">Explore</Link><Link to="/trips">My trips</Link><Link to="/calendar">Calendar</Link><Link to="/community">Community</Link></nav>
      <Link className="grid h-10 w-10 place-items-center rounded-full border border-mist bg-white font-serif font-bold text-coral no-underline" title="Open profile" to="/profile">{(user.firstName || 'G').slice(0, 1).toUpperCase()}</Link>
    </header>
  )
}

export default LandingHeader
