import { useState } from 'react'
import { Alert, Button, Modal, SegmentedControl, TextInput, UnstyledButton } from '@mantine/core'
import { CalendarDays, CircleAlert, Pencil, Repeat, Sparkles } from 'lucide-react'
import { entryTypes, icons, palette, week } from './appearance.js'
import { formatDate, formatWeekday, shiftDate } from './dates.js'
import { getDay, getStats } from './tracker.js'
import { HabitCircle } from './HabitCircle.jsx'

export function StorageAlert({ issue }) {
  return issue && <Alert color="red" role="alert" icon={<CircleAlert size={16} />}>{issue}</Alert>
}

function EntryForm({ entry, initialType, onSave, onClose }) {
  const [name, setName] = useState(entry?.name ?? '')
  const [type, setType] = useState(entry?.type ?? initialType)
  const [color, setColor] = useState(entry?.color ?? palette[0][0])
  const [icon, setIcon] = useState(entry?.icon ?? 'BookOpen')
  const [repeat, setRepeat] = useState(entry?.schedule.mode ?? 'daily')
  const [days, setDays] = useState(entry?.schedule.days ?? [])
  const [errors, setErrors] = useState({})

  function toggleDay(day) {
    setDays((current) => current.includes(day) ? current.filter((value) => value !== day) : [...current, day])
    if (errors.days) setErrors((current) => ({ ...current, days: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Введите название'
    if (repeat === 'weekdays' && days.length === 0) nextErrors.days = 'Выберите хотя бы один день'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      onSave({ name: name.trim(), type, color, icon, schedule: { mode: repeat, days: repeat === 'daily' ? [] : days } })
    }
  }

  return (
    <form className="entry-form" noValidate onSubmit={handleSubmit}>
      <div className="entry-form__preview"><HabitCircle icon={icon} color={color} large /></div>
      <TextInput
        label="Название"
        value={name}
        onChange={(event) => {
          setName(event.currentTarget.value)
          if (errors.name) setErrors((current) => ({ ...current, name: undefined }))
        }}
        required
        error={errors.name}
      />
      <fieldset>
        <legend>Тип записи</legend>
        <SegmentedControl fullWidth value={type} onChange={setType} data={entryTypes} />
      </fieldset>
      <fieldset>
        <legend>Цвет</legend>
        <div className="color-choices">
          {palette.map(([value, label]) => (
            <UnstyledButton
              key={value}
              className="color-choice"
              style={{ '--swatch': value }}
              aria-label={label}
              aria-pressed={color === value}
              onClick={() => setColor(value)}
              title={label}
            ><span aria-hidden="true" /></UnstyledButton>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Иконка</legend>
        <div className="icon-choices" tabIndex={0} role="group" aria-label="Прокручиваемая сетка иконок">
          {Object.entries(icons).map(([value, [Icon, label]]) => (
            <UnstyledButton
              key={value}
              className="icon-choice"
              aria-pressed={icon === value}
              aria-label={label}
              title={label}
              onClick={() => setIcon(value)}
            ><Icon size={21} strokeWidth={1.9} aria-hidden="true" /></UnstyledButton>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Расписание</legend>
        <SegmentedControl
          fullWidth
          value={repeat}
          onChange={(value) => {
            setRepeat(value)
            if (errors.days) setErrors((current) => ({ ...current, days: undefined }))
          }}
          data={[
            { value: 'daily', label: 'Каждый день' },
            { value: 'weekdays', label: 'Выбранные дни недели' },
          ]}
        />
        {repeat === 'weekdays' && (
          <div className="week-choices" role="group" aria-label="Дни недели">
            {week.map(({ value, short, name: dayName }) => (
              <UnstyledButton
                key={value}
                aria-label={dayName}
                aria-pressed={days.includes(value)}
                title={dayName}
                onClick={() => toggleDay(value)}
              >{short}</UnstyledButton>
            ))}
          </div>
        )}
        {repeat === 'weekdays' && errors.days && <p className="field-error" role="alert">{errors.days}</p>}
      </fieldset>
      <div className="dialog-actions">
        <Button type="button" variant="default" className="secondary-button" onClick={onClose}>Отмена</Button>
        <Button type="submit" className="primary-button">{entry ? 'Сохранить' : 'Создать'}</Button>
      </div>
    </form>
  )
}

function HistoryDay({ entry, date, today }) {
  const { planned, completed } = getDay(entry, date, today)
  const missed = planned && completed === 0 && date < today
  const status = !planned
    ? (date < entry.createdOn ? 'До создания' : 'Вне плана')
    : (missed ? 'Пропуск' : null)
  const count = planned ? (completed ? '1/1' : '0/1') : '—'
  const classes = [
    'history-day',
    date === today && 'history-day--today',
    planned && completed === 1 && 'history-day--done',
    missed && 'history-day--missed',
  ].filter(Boolean).join(' ')

  return (
    <li className={classes} aria-current={date === today ? 'date' : undefined}>
      <span className="history-day__weekday">{formatWeekday(date)}</span>
      <time className="history-day__number" dateTime={date} title={formatDate(date)}>
        {Number(date.slice(-2))}
      </time>
      <span className="history-day__count">{count}</span>
      {status && <span className="history-day__status">{status}</span>}
    </li>
  )
}

function EntryDetails({ entry, today, onEdit }) {
  const todayStatus = getDay(entry, today, today)
  const { completed, percentage } = getStats(entry, today)
  const schedule = entry.schedule.mode === 'daily'
    ? 'Каждый день'
    : week.filter(({ value }) => entry.schedule.days.includes(value)).map(({ short }) => short).join(', ')

  return (
    <div className="entry-details">
      <div className="entry-details__hero">
        <HabitCircle icon={entry.icon} color={entry.color} large count={todayStatus.planned ? (todayStatus.completed ? '1/1' : '0/1') : '—'} />
        <h3>{entry.name}</h3>
        <span className="entry-details__schedule"><Repeat size={16} aria-hidden="true" />{schedule}</span>
      </div>
      <section className="history">
        <h3>Последние 7 дней</h3>
        <ol className="history-grid">
          {Array.from({ length: 7 }, (_, index) => shiftDate(today, index - 6)).map((date) => (
            <HistoryDay key={date} entry={entry} date={date} today={today} />
          ))}
        </ol>
      </section>
      <dl className="entry-stats">
        <div><dt>Выполнено дней</dt><dd>{completed}</dd></div>
        <div><dt>За всё время</dt><dd>{percentage === null ? '—' : String(percentage) + '%'}</dd></div>
      </dl>
      <Button className="primary-button" fullWidth onClick={onEdit} leftSection={<Pencil size={16} />}>
        Редактировать
      </Button>
    </div>
  )
}

export function EntryDialog({ dialog, entry, today, issue, onClose, onFormClose, onChoose, onEdit, onSave }) {
  const kind = dialog?.kind
  const editing = kind === 'edit'
  const title = {
    choose: 'Добавить запись',
    create: 'Новая запись',
    edit: 'Редактирование',
    details: entry?.type === 'task' ? 'Регулярное дело' : 'Привычка',
  }[kind]

  return (
    <Modal
      opened={Boolean(dialog)}
      onClose={editing || kind === 'create' ? onFormClose : onClose}
      title={title}
      centered
      size={540}
      withCloseButton
      closeButtonProps={{ 'aria-label': 'Закрыть' }}
      classNames={{ inner: 'entry-modal__inner', content: 'entry-modal__content', header: 'entry-modal__header', title: 'entry-modal__title', body: 'entry-modal__body' }}
      transitionProps={{ transition: 'fade', duration: 160 }}
      overlayProps={{ color: '#17283E', backgroundOpacity: 0.35 }}
    >
      <StorageAlert issue={issue} />
      {kind === 'choose' && (
        <div className="type-choices">
          {entryTypes.map(({ value, label }) => {
            const Icon = value === 'habit' ? Sparkles : CalendarDays
            return (
              <UnstyledButton className="type-choice" key={value} onClick={() => onChoose(value)}>
                <span className="type-choice__icon"><Icon size={21} aria-hidden="true" /></span>
                {label}
              </UnstyledButton>
            )
          })}
        </div>
      )}
      {(kind === 'create' || (editing && entry)) && (
        <EntryForm
          key={editing ? entry.id : dialog.type}
          entry={editing ? entry : undefined}
          initialType={dialog.type}
          onSave={onSave}
          onClose={onFormClose}
        />
      )}
      {kind === 'details' && entry && <EntryDetails entry={entry} today={today} onEdit={onEdit} />}
    </Modal>
  )
}
