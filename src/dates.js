import { useEffect, useState } from 'react'

const fullDate = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })
const shortDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' })
const shortWeekday = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' })

function dateKey(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-')
}

function fromKey(key) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day, 12)
}

export function getToday() {
  return dateKey(new Date())
}

export function shiftDate(key, days) {
  const date = fromKey(key)
  date.setDate(date.getDate() + days)
  return dateKey(date)
}

export const weekdayOf = (key) => fromKey(key).getDay()
export const formatDate = (key) => fullDate.format(fromKey(key))
export const formatShortDate = (key) => shortDate.format(fromKey(key))
export const formatWeekday = (key) => shortWeekday.format(fromKey(key))

export function useToday() {
  const [today, setToday] = useState(getToday)

  useEffect(() => {
    let timer
    function refresh() {
      window.clearTimeout(timer)
      setToday(getToday())
      const now = new Date()
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = window.setTimeout(refresh, Math.min(midnight.getTime() - now.getTime() + 25, 60_000))
    }
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return today
}
