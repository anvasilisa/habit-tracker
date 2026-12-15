import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { activeProfile, profileKey, readData, selectProfile, writeData } from '../src/profiles.js'

function memoryStorage() {
  const values = new Map()
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', memoryStorage())
  vi.stubGlobal('sessionStorage', memoryStorage())
})
afterEach(() => { vi.unstubAllGlobals() })

const data = { version: 2, entries: [{ id: 'a', days: { '2026-04-01': { planned: true, completed: 1 } } }] }

test('логин нормализуется и сохраняется только во вкладке', () => {
  expect(selectProfile(' User1 ')).toBe('user1')
  expect(activeProfile()).toBe('user1')
  vi.stubGlobal('sessionStorage', memoryStorage())
  expect(activeProfile()).toBeNull()
})

test('после выхода и повторного входа остаётся история своего профиля', () => {
  writeData(selectProfile('User1'), data)
  selectProfile('')
  expect(activeProfile()).toBeNull()
  const second = selectProfile('user2')
  expect(readData(second).entries).toEqual([])
  writeData(second, { version: 2, entries: [{ id: 'b' }] })
  expect(readData(selectProfile(' user1 '))).toEqual(data)
  expect(readData(second).entries).toEqual([{ id: 'b' }])
})

test('старое хранилище не присваивается первому профилю и остаётся неизменным', () => {
  const legacy = JSON.stringify({ ...data, version: 1, signedIn: true })
  localStorage.setItem('habit-tracker:v1', legacy)
  const profile = selectProfile('user1')
  expect(readData(profile).entries).toEqual([])
  writeData(profile, { version: 2, entries: [] })
  expect(localStorage.getItem('habit-tracker:v1')).toBe(legacy)
})

test('ошибка чтения одного профиля не затрагивает другой', () => {
  writeData('user1', data)
  localStorage.setItem(profileKey('user2'), '{')
  expect(() => readData('user2')).toThrow()
  expect(readData('user1')).toEqual(data)
})
