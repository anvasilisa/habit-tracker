import { expect, test } from 'vitest'
import { closePastDays, createEntry, getDay, getPlan, getStats, toggleToday } from '../src/tracker.js'

const monday = '2026-12-14'
const habit = {
  name: 'Читать книгу',
  type: 'habit',
  color: '#3F32C7',
  icon: 'BookOpen',
  schedule: { mode: 'daily', days: [] },
}

test('создаёт привычку с заданными полями и пустой историей', () => {
  expect(createEntry(habit, 'h1', monday)).toEqual({
    ...habit,
    id: 'h1',
    createdOn: monday,
    closedThrough: '2026-12-13',
    days: {},
  })
})

test('создаёт регулярное дело с типом task', () => {
  const task = createEntry({ ...habit, name: 'Полить цветы', type: 'task' }, 't1', monday)
  expect(task).toMatchObject({ id: 't1', name: 'Полить цветы', type: 'task' })
})

test('отмечает выполнение привычки с 0/1 до 1/1', () => {
  const entry = createEntry(habit, 'h1', monday)
  expect(getDay(entry, monday, monday)).toEqual({ planned: true, completed: 0 })

  const done = toggleToday(entry, monday)
  expect(getDay(done, monday, monday)).toEqual({ planned: true, completed: 1 })
})

test('отменяет выполнение привычки с 1/1 до 0/1', () => {
  const done = toggleToday(createEntry(habit, 'h1', monday), monday)
  expect(getDay(done, monday, monday)).toEqual({ planned: true, completed: 1 })

  const undone = toggleToday(done, monday)
  expect(getDay(undone, monday, monday)).toEqual({ planned: true, completed: 0 })
})

test('не ставит отметку в понедельник для привычки по средам', () => {
  const schedule = { mode: 'weekdays', days: [3] }
  const entry = createEntry({ ...habit, schedule }, 'h1', monday)
  const result = toggleToday(entry, monday)

  expect(getDay(result, monday, monday)).toEqual({ planned: false, completed: 0 })
  expect(result.days).toEqual({})
})

test('из пятницы и среды выбирает только ближайшую среду после понедельника', () => {
  const schedule = { mode: 'weekdays', days: [5, 3] }
  const entry = createEntry({ ...habit, schedule }, 'h1', monday)

  expect(getPlan([entry], monday)).toEqual({
    current: [],
    tomorrow: [],
    upcoming: [{ entry, date: '2026-12-16' }],
  })
})

test('сохраняет отметку при исключении и возврате понедельника в расписание', () => {
  const done = toggleToday(createEntry(habit, 'h1', monday), monday)
  const excluded = { ...done, schedule: { mode: 'weekdays', days: [3] } }
  expect(getDay(excluded, monday, monday)).toEqual({ planned: false, completed: 1 })
  expect(getStats(excluded, monday).completed).toBe(0)

  const restored = { ...excluded, schedule: { mode: 'weekdays', days: [1, 3] } }
  expect(getDay(restored, monday, monday)).toEqual({ planned: true, completed: 1 })
  expect(getStats(restored, monday).completed).toBe(1)
})

test('округляет два выполнения из трёх плановых дней до 67%', () => {
  const first = toggleToday(createEntry(habit, 'h1', monday), monday)
  const second = toggleToday(first, '2026-12-15')
  const wednesday = '2026-12-16'
  const entry = closePastDays(second, wednesday)

  expect(getStats(entry, wednesday)).toEqual({ completed: 2, planned: 3, percentage: 67 })
})

test('повторная обработка прошедших дней не дублирует и не меняет историю', () => {
  const done = toggleToday(createEntry(habit, 'h1', monday), monday)
  const once = closePastDays(done, '2026-12-16')
  const twice = closePastDays(once, '2026-12-16')

  expect(twice.closedThrough).toBe('2026-12-15')
  expect(twice.days).toEqual({
    '2026-12-14': { planned: true, completed: 1 },
    '2026-12-15': { planned: true, completed: 0 },
  })
})
