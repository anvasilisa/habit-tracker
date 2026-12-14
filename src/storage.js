import { useCallback, useEffect, useState } from 'react'
import { getToday } from './dates.js'
import { closePastDays } from './tracker.js'

const key = 'habit-tracker:v1'
const readError = 'Не удалось прочитать данные приложения.'
const writeError = 'Не удалось сохранить изменения. Повторите действие.'

function emptyData() {
  return { version: 1, signedIn: false, entries: [] }
}

function readData() {
  const raw = localStorage.getItem(key)
  if (raw === null) return emptyData()
  const data = JSON.parse(raw)
  if (data?.version !== 1 || typeof data.signedIn !== 'boolean' || !Array.isArray(data.entries)) {
    throw new Error('Unsupported tracker data')
  }
  return data
}

function writeData(data) {
  localStorage.setItem(key, JSON.stringify(data))
}

function initialView() {
  try {
    return { data: readData(), issue: null }
  } catch {
    return { data: emptyData(), issue: readError }
  }
}

function archivePastDays(data, today) {
  const entries = data.entries.map((entry) => closePastDays(entry, today))
  return entries.some((entry, index) => entry !== data.entries[index]) ? { ...data, entries } : data
}

export function useTracker(today) {
  const [view, setView] = useState(initialView)

  const refresh = useCallback(() => {
    let data
    try {
      data = readData()
    } catch {
      setView((current) => ({ ...current, issue: readError }))
      return
    }
    try {
      const updated = archivePastDays(data, getToday())
      if (updated !== data) writeData(updated)
      setView({ data: updated, issue: null })
    } catch {
      setView({ data, issue: writeError })
    }
  }, [])

  useEffect(() => { refresh() }, [today, refresh])
  useEffect(() => {
    function handleStorage(event) {
      if (event.key === key || event.key === null) refresh()
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [refresh])

  function update(change) {
    try {
      const date = getToday()
      const current = readData()
      const data = change(archivePastDays(current, date), date)
      writeData(data)
      setView({ data, issue: null })
      return true
    } catch {
      setView((state) => ({ ...state, issue: writeError }))
      return false
    }
  }

  return { ...view, update }
}
