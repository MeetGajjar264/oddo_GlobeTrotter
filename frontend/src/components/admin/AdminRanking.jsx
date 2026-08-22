function AdminRanking({ title, items, valueLabel }) {
  return <div className="border border-mist bg-white p-5"><div className="mb-5 flex items-center justify-between"><h2 className="font-serif text-xl">{title}</h2><span className="text-[10px] font-bold uppercase tracking-[1.5px] text-sage">{valueLabel}</span></div>{items.length ? <ol className="space-y-4">{items.slice(0, 5).map((item, index) => <li key={item.id || item.name} className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-paper text-xs font-bold text-coral">{index + 1}</span><span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{item.name}</span><span className="text-xs text-sage">{item.value}</span></li>)}</ol> : <p className="text-sm text-muted">No data available yet.</p>}</div>
}

export default AdminRanking
