function ActivityTimelineRow({ activity }) {
  const details = activity.activity || activity
  const cost = activity.estimatedCost ?? details.estimatedCost
  return <div className="relative grid grid-cols-[1fr_105px] gap-3 pl-8 before:absolute before:left-3 before:top-0 before:h-full before:border-l before:border-dashed before:border-sage sm:grid-cols-[1fr_130px] sm:gap-4 sm:pl-10"><span className="absolute left-[7px] top-5 z-10 h-3 w-3 rounded-full border-2 border-paper bg-coral" /><div className="flex min-h-[76px] items-center border border-mist bg-white px-4 py-3"><div><h3 className="font-serif text-lg text-ink">{details.name || 'Planned activity'}</h3><p className="mt-1 text-xs text-sage">{activity.startTime && activity.endTime ? `${activity.startTime} - ${activity.endTime}` : details.category || 'Activity'}{details.description ? ` · ${details.description}` : ''}</p></div></div><div className="flex min-h-[76px] items-center justify-center border border-mist bg-white px-2 text-center"><span className="text-sm font-bold text-ink">{cost != null ? `${cost} ${activity.currency || details.currency || 'USD'}` : 'No expense'}</span></div></div>
}

export default ActivityTimelineRow
