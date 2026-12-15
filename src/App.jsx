import { useState } from 'react'
import { Login } from './Login.jsx'
import { Dashboard } from './Dashboard.jsx'
import { EntryDialog, StorageAlert } from './EntryDialog.jsx'
import { useToday } from './dates.js'
import { useTracker } from './storage.js'
import { activeProfile, selectProfile } from './profiles.js'
import { createEntry, toggleToday } from './tracker.js'

function generateId() {
  return crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), (value) => value.toString(36)).join('-')
}

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      return { profile: activeProfile() }
    } catch {
      return { issue: 'Не удалось прочитать текущий профиль.' }
    }
  })

  function changeProfile(login) {
    try {
      setSession({ profile: selectProfile(login) })
    } catch {
      setSession({
        issue: login
          ? 'Не удалось сохранить профиль вкладки. Проверьте настройки браузера.'
          : 'Выход мог не завершиться. После обновления страницы профиль может восстановиться.',
      })
    }
  }

  if (session.profile) {
    return <Tracker key={session.profile} profile={session.profile} onExit={() => changeProfile('')} />
  }

  return (
    <>
      {session.issue && <div className="storage-notice"><StorageAlert issue={session.issue} /></div>}
      <Login onEnter={changeProfile} />
    </>
  )
}

function Tracker({ profile, onExit }) {
  const today = useToday()
  const { data, issue, update } = useTracker(today, profile)
  const [dialog, setDialog] = useState(null)
  const openDetails = (id) => setDialog({ kind: 'details', id })
  const openCreate = (type, fromChoice = false) => setDialog({ kind: 'create', type, fromChoice })
  const openChoice = () => setDialog({ kind: 'choose' })
  const close = () => setDialog(null)
  const entry = data.entries.find(({ id }) => id === dialog?.id)

  function closeForm() {
    if (dialog?.kind === 'edit') openDetails(dialog.id)
    else if (dialog?.fromChoice) openChoice()
    else close()
  }

  function saveEntry(fields) {
    const editingId = dialog?.kind === 'edit' ? dialog.id : null
    const id = editingId ?? generateId()
    const saved = update((current, date) => ({
      ...current,
      entries: editingId
        ? current.entries.map((item) => item.id === id ? { ...item, ...fields } : item)
        : [...current.entries, createEntry(fields, id, date)],
    }))
    if (!saved) return
    if (editingId) openDetails(id)
    else close()
  }

  function completeEntry(id) {
    update((current, date) => ({
      ...current,
      entries: current.entries.map((item) => item.id === id ? toggleToday(item, date) : item),
    }))
  }

  return (
    <>
      {issue && !dialog && <div className="storage-notice"><StorageAlert issue={issue} /></div>}
      <Dashboard
        onExit={onExit}
        entries={data.entries}
        today={today}
        onOpen={openDetails}
        onNewHabit={() => openCreate('habit')}
        onAdd={openChoice}
        onToggle={completeEntry}
      />
      <EntryDialog
        dialog={dialog}
        entry={entry}
        today={today}
        issue={issue}
        onClose={close}
        onFormClose={closeForm}
        onChoose={(type) => openCreate(type, true)}
        onEdit={() => setDialog({ kind: 'edit', id: entry.id })}
        onSave={saveEntry}
      />
    </>
  )
}
