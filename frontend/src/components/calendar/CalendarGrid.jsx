import { dateKey, getMonthDays } from '../../controllers/calendarController'

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function CalendarGrid({ month, trips, onPrevious, onNext }) {
  const days = getMonthDays(month)
  const monthIndex = month.getMonth()
  const isToday = (day) => dateKey(day) === dateKey(new Date())
  const tripsOnDay = (day) => trips.filter((trip) => trip.startDate && trip.startDate <= dateKey(day) && (!trip.endDate || trip.endDate >= dateKey(day)))
  return <div className="overflow-hidden border border-[#e1e4df] bg-white"><div className="flex items-center justify-between border-b border-[#e1e4df] px-5 py-5"><button type="button" className="grid h-9 w-9 place-items-center border border-mist text-xl text-ink hover:border-coral" onClick={onPrevious} aria-label="Previous month">←</button><h2 className="font-serif text-2xl">{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2><button type="button" className="grid h-9 w-9 place-items-center border border-mist text-xl text-ink hover:border-coral" onClick={onNext} aria-label="Next month">→</button></div><div className="grid grid-cols-7 border-b border-[#e1e4df]">{weekDays.map((day) => <span key={day} className="border-r border-[#e1e4df] px-2 py-3 text-center text-[10px] font-bold uppercase tracking-[1px] text-sage">{day}</span>)}</div><div className="grid grid-cols-7">{days.map((day) => { const dayTrips = tripsOnDay(day); const inMonth = day.getMonth() === monthIndex; return <div key={dateKey(day)} className={`min-h-[92px] border-b border-r border-[#e1e4df] p-2 ${inMonth ? 'bg-white' : 'bg-paper/60'} ${isToday(day) ? 'ring-2 ring-inset ring-coral' : ''}`}><span className={`text-xs ${inMonth ? 'text-ink' : 'text-sage/50'}`}>{day.getDate()}</span><div className="mt-2 space-y-1">{dayTrips.slice(0, 2).map((trip) => <span key={trip.id} className="block truncate bg-ink px-1.5 py-1 text-[10px] font-bold text-paper" title={trip.name}>{trip.startDate === dateKey(day) ? trip.name : '· ' + trip.name}</span>)}</div></div> })}</div></div>
}

export default CalendarGrid
