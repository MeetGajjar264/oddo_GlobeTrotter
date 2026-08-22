function AdminMetric({ label, value, detail, accent = 'coral' }) {
  return <div className="border border-mist bg-white p-5"><p className="text-[10px] font-bold uppercase tracking-[1.8px] text-sage">{label}</p><strong className={`mt-3 block font-serif text-4xl ${accent === 'sage' ? 'text-sage' : 'text-coral'}`}>{value}</strong><p className="mt-2 text-xs text-muted">{detail}</p></div>
}

export default AdminMetric
