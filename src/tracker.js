import { shiftDate, weekdayOf } from './dates.js'

const emptyDay = { planned: false, completed: 0 }

function isScheduled(entry, date) {
  return date >= entry.createdOn &&
    (entry.schedule.mode === 'daily' || entry.schedule.days.includes(weekdayOf(date)))
}

export function createEntry(fields, id, today) {
  return { ...fields, id, createdOn: today, closedThrough: shiftDate(today, -1), days: {} }
}

export function closePastDays(entry, today) {
  const yesterday = shiftDate(today, -1)
  if (entry.closedThrough >= yesterday) return entry

  const days = { ...entry.days }
  for (let date = shiftDate(entry.closedThrough, 1); date <= yesterday; date = shiftDate(date, 1)) {
    const planned = isScheduled(entry, date)
    const completed = days[date]?.completed ?? 0
    if (planned || completed) {
      days[date] = { planned, completed }
    } else {
      delete days[date]
    }
  }
  return { ...entry, closedThrough: yesterday, days }
}

export function getDay(entry, date, today) {
  if (date < entry.createdOn) return emptyDay
  if (date < today && date <= entry.closedThrough) return entry.days[date] ?? emptyDay
  return { planned: isScheduled(entry, date), completed: entry.days[date]?.completed ?? 0 }
}

export function toggleToday(entry, today) {
  const day = getDay(entry, today, today)
  if (!day.planned) return entry
  return {
    ...entry,
    days: { ...entry.days, [today]: { planned: true, completed: day.completed === 1 ? 0 : 1 } },
  }
}

export function getPlan(entries, today) {
  const dateTomorrow = shiftDate(today, 1)
  const forecast = Array.from({ length: 8 }, (_, index) => shiftDate(today, index + 1))
  const current = []
  const tomorrow = []
  const upcoming = []
  for (const entry of entries) {
    if (isScheduled(entry, today)) current.push({ entry, date: today })
    if (entry.schedule.mode === 'daily' || entry.schedule.days.length === 7) continue
    const next = forecast.find((date) => isScheduled(entry, date))
    if (next === dateTomorrow) tomorrow.push({ entry, date: next })
    else if (next) upcoming.push({ entry, date: next })
  }
  upcoming.sort((left, right) => left.date.localeCompare(right.date))
  return { current, tomorrow, upcoming }
}

export function getStats(entry, today) {
  let completed = 0
  let planned = 0
  for (const [date, day] of Object.entries(entry.days)) {
    if (date < today && date <= entry.closedThrough && day.planned) {
      planned += 1
      completed += day.completed
    }
  }
  const firstOpenDate = entry.closedThrough < today ? shiftDate(entry.closedThrough, 1) : today
  for (let date = firstOpenDate; date <= today; date = shiftDate(date, 1)) {
    const day = getDay(entry, date, today)
    if (day.planned) {
      planned += 1
      completed += day.completed
    }
  }
  return { completed, planned, percentage: planned ? Math.round(completed / planned * 100) : null }
}
