function DestinationCard({ city, fallbackImage, onSelect }) {
  return (
    <button className="group relative aspect-[4/3] overflow-hidden bg-sage text-left" onClick={onSelect}>
      <img className="h-full w-full object-cover transition duration-300 group-hover:scale-105" src={city.imageUrl || fallbackImage} alt={city.name} />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-3 pb-3 pt-8 text-paper"><strong className="block font-serif text-lg">{city.name}</strong><small className="text-xs text-sage-light">{city.country}</small></span>
    </button>
  )
}

export default DestinationCard
