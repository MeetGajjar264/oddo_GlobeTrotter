import api from '../services/api'

export const loadCalendarTrips = async () => {
  const { data } = await api.get('/trips')
  return Array.isArray(data) ? data : []
}

export const formatMonth = (date) => date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

export const getMonthDays = (month) => {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
  const start = new Date(firstDay)
  start.setDate(1 - firstDay.getDay())
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start)
    day.setDate(start.getDate() + index)
    return day
  })
}

export const dateKey = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
