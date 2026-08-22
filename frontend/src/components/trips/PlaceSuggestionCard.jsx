function PlaceSuggestionCard({ city, selected, onSelect }) {
  return (
    <button type="button" className={`group relative aspect-[4/3] overflow-hidden border-2 text-left transition ${selected ? 'border-coral' : 'border-transparent'}`} onClick={onSelect}>
      <img className="h-full w-full object-cover transition duration-300 group-hover:scale-105" src={city.imageUrl} alt={city.name} />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent px-3 pb-3 pt-9 text-paper"><strong className="block font-serif text-lg">{city.name}</strong><small className="text-xs text-sage-light">{city.country}</small></span>
      {selected && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-coral text-sm text-white">✓</span>}
    </button>
  )
}

export default PlaceSuggestionCard
