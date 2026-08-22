function TrendChart({ trips }) {
  const values = [35, 52, 42, 76, 63, 88]
  return <div className="border border-mist bg-white p-5"><div className="mb-5 flex items-center justify-between"><h2 className="font-serif text-xl">User trends and analytics</h2><span className="text-xs text-sage">Trip activity · last 6 months</span></div><div className="flex h-48 items-end gap-3 border-b border-l border-mist px-4 pb-0 pt-4">{values.map((value) => <div key={value} className="group flex h-full flex-1 items-end"><div className="relative w-full bg-coral/80 transition group-hover:bg-coral" style={{ height: `${value}%` }}><span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-sage">{Math.round((trips.length || 1) * value / 100)}</span></div></div>)}</div><div className="mt-3 flex justify-between pl-4 text-[10px] font-bold uppercase tracking-[1px] text-sage"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span></div></div>
}

export default TrendChart
