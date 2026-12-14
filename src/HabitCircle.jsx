import { icons } from './appearance.js'

export function HabitCircle({ icon, color, count, completed = false, large = false }) {
  const [Icon] = icons[icon] ?? icons.BookOpen
  const classes = [
    'habit-circle',
    large && 'habit-circle--large',
    color === '#3F32C7' && 'habit-circle--indigo',
  ].filter(Boolean).join(' ')

  return (
    <span
      className={classes}
      style={{ '--habit-fill': completed ? 'var(--complete)' : color }}
      aria-hidden="true"
    >
      <span className="habit-circle__icon">
        <Icon size={large ? 32 : 25} strokeWidth={2.25} />
      </span>
      {count && <span className="habit-circle__count">{count}</span>}
    </span>
  )
}
