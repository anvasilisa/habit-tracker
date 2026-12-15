const activeKey = 'habit-tracker:v2:active-user'

export function activeProfile() {
  return sessionStorage.getItem(activeKey)
}

export function selectProfile(login) {
  const profile = login.trim().toLowerCase()
  if (profile) sessionStorage.setItem(activeKey, profile)
  else sessionStorage.removeItem(activeKey)
  return profile
}

export function profileKey(profile) {
  return 'habit-tracker:v2:user:' + profile
}

export function emptyData() {
  return { version: 2, entries: [] }
}

export function readData(profile) {
  const raw = localStorage.getItem(profileKey(profile))
  if (raw === null) return emptyData()
  const data = JSON.parse(raw)
  if (data?.version !== 2 || !Array.isArray(data.entries)) {
    throw new Error('Unsupported tracker data')
  }
  return data
}

export function writeData(profile, data) {
  localStorage.setItem(profileKey(profile), JSON.stringify(data))
}
