function TripCard({ trip, fallbackImage }) {
  return (
    <article className="border border-mist bg-white p-4"><div className="mb-4 aspect-[4/3] bg-sage-light" style={{ backgroundImage: `url(${trip.coverPhoto || fallbackImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }} /><h3 className="font-serif text-xl">{trip.name}</h3><p className="mt-2 text-xs text-sage">{trip.startDate || 'Dates to be decided'} · {trip.status || 'DRAFT'}</p></article>
  )
}

export default TripCard
