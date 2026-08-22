import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProfileDetails from '../components/profile/ProfileDetails'
import ProfileTripCard from '../components/profile/ProfileTripCard'
import { loadProfile, updateProfile } from '../controllers/profileController'

const fallbackProfile = { firstName: '', lastName: '', email: '', city: '', country: '', bio: '', photoUrl: '' }

function ProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(() => ({ ...fallbackProfile, ...JSON.parse(localStorage.getItem('globetrotter_user') || '{}') }))
  const [values, setValues] = useState(profile)
  const [trips, setTrips] = useState([])
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => { loadProfile().then(({ profile: loadedProfile, trips: loadedTrips }) => { setProfile(loadedProfile); setValues(loadedProfile); setTrips(loadedTrips) }).catch(() => setError('We could not load your profile right now.')).finally(() => setLoading(false)) }, [])
  const onChange = (event) => { const { name, value } = event.target; setValues((current) => ({ ...current, [name]: value })) }
  const onPhotoChange = (event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setValues((current) => ({ ...current, photoUrl: reader.result })); reader.readAsDataURL(file) }
  const onSave = async () => { setSaving(true); setError(''); try { const saved = await updateProfile({ firstName: values.firstName, lastName: values.lastName, city: values.city, country: values.country, bio: values.bio, photoUrl: values.photoUrl }); setProfile(saved); setValues(saved); setEditing(false); setMessage('Profile details updated.') } catch (requestError) { setError(requestError.response?.data?.error || 'Unable to save your profile.') } finally { setSaving(false) } }
  const signOut = () => { localStorage.removeItem('globetrotter_token'); localStorage.removeItem('globetrotter_user'); navigate('/login') }
  const plannedTrips = trips.filter((trip) => trip.status !== 'COMPLETED')
  const previousTrips = trips.filter((trip) => trip.status === 'COMPLETED')

  return <main className="min-h-screen bg-paper text-ink"><header className="mx-auto flex max-w-[1440px] items-center justify-between border-b border-mist px-6 py-5 md:px-10"><Link className="font-serif text-xl font-bold tracking-tight no-underline" to="/home">Globe<span className="text-coral">Trotter</span></Link><button className="text-xs font-bold text-sage" onClick={signOut}>Sign out</button></header><section className="mx-auto max-w-[1100px] px-6 pb-16 pt-10 md:px-10 md:pt-14"><div className="mb-8 border-b border-mist pb-5"><p className="mb-3 text-[11px] font-bold uppercase tracking-[2.4px] text-coral">Your account</p><h1 className="font-serif text-4xl md:text-5xl">Your <em>profile.</em></h1></div>{loading ? <p className="py-12 text-center text-sm text-muted">Loading your profile...</p> : <><ProfileDetails profile={profile} values={values} editing={editing} onChange={onChange} onPhotoChange={onPhotoChange} onEdit={() => { setEditing(true); setMessage('') }} onCancel={() => { setValues(profile); setEditing(false) }} onSave={onSave} saving={saving} />{error && <p className="mt-5 text-center text-sm text-[#BD4834]" role="alert">{error}</p>}{message && <p className="mt-5 text-center text-sm text-[#4D7763]" role="status">{message}</p>}<section className="pt-8"><div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-2xl">Planned trips</h2><Link className="text-xs font-bold text-coral no-underline" to="/trips/new">+ Plan a trip</Link></div>{plannedTrips.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{plannedTrips.map((trip) => <ProfileTripCard key={trip.id} trip={trip} />)}</div> : <div className="border border-dashed border-mist px-5 py-8 text-sm text-muted">No planned trips yet. Start building your next adventure.</div>}</section><section className="pt-10"><h2 className="mb-4 font-serif text-2xl">Previous trips</h2>{previousTrips.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{previousTrips.map((trip) => <ProfileTripCard key={trip.id} trip={trip} />)}</div> : <div className="border border-dashed border-mist px-5 py-8 text-sm text-muted">Completed trips will appear here.</div>}</section></>}</section></main>
}

export default ProfilePage
