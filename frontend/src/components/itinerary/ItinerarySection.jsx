function ItinerarySection({ section, index, onChange }) {
  return (
    <article className="border border-mist bg-white p-5 md:p-6">
      <div className="mb-5 flex items-center justify-between gap-4"><h2 className="font-serif text-2xl">Section {index + 1}</h2><span className="text-[11px] font-bold uppercase tracking-[2px] text-sage">{section.activities || 0} activities</span></div>
      <label className="mb-5 block text-xs font-bold text-[#53615f]">What belongs here?<textarea rows="2" name="description" value={section.description} onChange={(event) => onChange(index, event)} placeholder="All the necessary information about this section..." /></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block text-xs font-bold text-[#53615f]">Date range<input name="dateRange" value={section.dateRange} onChange={(event) => onChange(index, event)} placeholder="e.g. 05 Jan to 08 Jan" /></label><label className="block text-xs font-bold text-[#53615f]">Budget of this section<input name="budget" type="number" min="0" value={section.budget} onChange={(event) => onChange(index, event)} placeholder="0" /></label></div>
    </article>
  )
}

export default ItinerarySection
