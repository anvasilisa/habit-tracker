import { ActionIcon, Button, Checkbox, Group, UnstyledButton } from '@mantine/core'
import { CalendarDays, Check, ListTodo, Plus } from 'lucide-react'
import { HabitCircle } from './HabitCircle.jsx'
import { formatDate, formatShortDate } from './dates.js'
import { getPlan, getDay } from './tracker.js'

function PlanRow({ entry, date, today, onOpen, onToggle }) {
  const isToday = date === today
  const completed = isToday && getDay(entry, today, today).completed === 1

  return (
    <li className={completed ? 'plan-row plan-row--complete' : 'plan-row'}>
      {isToday ? (
        <Checkbox
          className="plan-row__check"
          aria-label={'Отметить «' + entry.name + '»'}
          checked={completed}
          onChange={() => onToggle(entry.id)}
        />
      ) : (
        <span className="plan-row__dot" style={{ '--entry-color': entry.color }} aria-hidden="true" />
      )}
      <UnstyledButton className="plan-row__name" onClick={() => onOpen(entry.id)}>
        {entry.name}
      </UnstyledButton>
      {isToday ? (
        <span className="plan-row__count">{completed ? '1/1' : '0/1'}</span>
      ) : (
        <time className="plan-row__date" dateTime={date}>{formatShortDate(date)}</time>
      )}
    </li>
  )
}

function FutureSection({ title, rows, today, onOpen }) {
  if (rows.length === 0) return null
  return (
    <section className="plan-section plan-section--future" aria-label={title}>
      <h2>{title}</h2>
      <ul className="plan-list">
        {rows.map(({ entry, date }) => (
          <PlanRow key={entry.id} entry={entry} date={date} today={today} onOpen={onOpen} />
        ))}
      </ul>
    </section>
  )
}

export function Dashboard({ entries, today, onOpen, onNewHabit, onAdd, onToggle, onExit }) {
  const { current, tomorrow, upcoming } = getPlan(entries, today)
  const completeCount = current.filter(({ entry }) => getDay(entry, today, today).completed === 1).length

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-title">
          <span className="dashboard-mark" aria-hidden="true"><Check size={23} strokeWidth={2.75} /></span>
          <h1>Мои привычки</h1>
        </div>
        <Group gap="xs">
          <time className="dashboard-date" dateTime={today}>
            <CalendarDays size={17} aria-hidden="true" />
            {formatDate(today)}
          </time>
          <Button size="xs" variant="subtle" onClick={onExit}>Выйти</Button>
        </Group>
      </header>

      <section className="habit-strip" aria-labelledby="habit-strip-title">
        <h2 id="habit-strip-title">Привычки</h2>
        <div className="habit-strip__scroll">
          {entries.filter((entry) => entry.type === 'habit').map((entry) => {
            const day = getDay(entry, today, today)
            const completed = day.planned && day.completed === 1
            const count = day.planned ? (completed ? '1/1' : '0/1') : '—'
            const status = day.planned ? (completed ? 'выполнено' : 'не выполнено') : 'вне плана на сегодня'

            return (
              <UnstyledButton
                className="habit-link"
                key={entry.id}
                onClick={() => onOpen(entry.id)}
                aria-label={'Открыть привычку «' + entry.name + '», ' + status}
              >
                <HabitCircle icon={entry.icon} color={entry.color} count={count} completed={completed} />
                <span className="habit-link__name" title={entry.name}>{entry.name}</span>
              </UnstyledButton>
            )
          })}
          <UnstyledButton className="habit-link habit-link--add" onClick={onNewHabit} aria-label="Создать привычку">
            <span className="habit-circle habit-circle--add" aria-hidden="true"><Plus size={30} strokeWidth={1.65} /></span>
            <span className="habit-link__name">Создать</span>
          </UnstyledButton>
        </div>
      </section>

      <section className="plan-section" aria-labelledby="today-plan-title">
        <div className="plan-section__heading">
          <h2 id="today-plan-title">Сегодня</h2>
          <span className="plan-total" aria-live="polite" aria-label={'Выполнено: ' + completeCount + ' из ' + current.length}>
            {completeCount}/{current.length}
          </span>
        </div>
        {current.length ? (
          <ul className="plan-list">
            {current.map(({ entry, date }) => (
              <PlanRow key={entry.id} entry={entry} date={date} today={today} onOpen={onOpen} onToggle={onToggle} />
            ))}
          </ul>
        ) : (
          <div className="plan-empty">
            <div className="plan-empty__icon" aria-hidden="true"><ListTodo size={25} strokeWidth={1.8} /></div>
            <div>
              <p>На сегодня ничего не запланировано</p>
              <span>Добавьте привычку или регулярное дело.</span>
            </div>
          </div>
        )}
        {current.length > 0 && completeCount === current.length && (
          <p className="plan-congratulations" role="status">
            <Check size={19} aria-hidden="true" /> Все дела на сегодня выполнены!
          </p>
        )}
      </section>

      <FutureSection title="Завтра" rows={tomorrow} today={today} onOpen={onOpen} />
      <FutureSection title="Ближайшие дни" rows={upcoming} today={today} onOpen={onOpen} />

      <ActionIcon className="floating-add" aria-label="Добавить запись" onClick={onAdd}>
        <Plus size={29} strokeWidth={1.9} aria-hidden="true" />
      </ActionIcon>
    </main>
  )
}
