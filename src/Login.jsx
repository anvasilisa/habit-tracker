import { useState } from 'react'
import { Button, PasswordInput, TextInput } from '@mantine/core'
import { Check, LockKeyhole, UserRound } from 'lucide-react'
import { HabitCircle } from './HabitCircle.jsx'

export function Login({ onEnter }) {
  const [errors, setErrors] = useState({})

  function handleSubmit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const nextErrors = {}
    if (!fields.get('login').trim()) nextErrors.login = 'Введите логин'
    if (!fields.get('password').trim()) nextErrors.password = 'Введите пароль'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) onEnter(fields.get('login'))
  }

  return (
    <main className="login-page">
      <div className="login-layout">
        <div className="login-art">
          <div className="login-art__composition" aria-hidden="true">
            <span className="login-art__orbit login-art__orbit--wide" />
            <span className="login-art__orbit login-art__orbit--narrow" />
            <span className="login-art__dot login-art__dot--top" />
            <span className="login-art__dot login-art__dot--bottom" />
            <span className="login-art__item login-art__item--book">
              <HabitCircle icon="BookOpen" color="#F6D336" large />
            </span>
            <span className="login-art__item login-art__item--plant">
              <HabitCircle icon="Sprout" color="#66CEB4" large />
            </span>
            <span className="login-art__item login-art__item--activity">
              <HabitCircle icon="Activity" color="#D67FDD" />
            </span>
            <span className="login-art__check"><Check size={23} strokeWidth={2.5} /></span>
          </div>
          <h1>Мои привычки</h1>
        </div>
        <div className="login-panel">
          <h2>Вход</h2>
          <p>Демонстрационный вход. Записи хранятся в этом браузере отдельно для каждого логина. Пароль не проверяется, данные не защищены.</p>
          <form onSubmit={handleSubmit} noValidate autoComplete="off">
            <TextInput
              label="Логин"
              name="login"
              required
              autoComplete="off"
              leftSection={<UserRound size={17} aria-hidden="true" />}
              error={errors.login}
              onChange={() => errors.login && setErrors((current) => ({ ...current, login: undefined }))}
            />
            <PasswordInput
              label="Пароль"
              name="password"
              required
              autoComplete="new-password"
              leftSection={<LockKeyhole size={17} aria-hidden="true" />}
              visibilityToggleButtonProps={{ 'aria-label': 'Показать или скрыть пароль' }}
              error={errors.password}
              onChange={() => errors.password && setErrors((current) => ({ ...current, password: undefined }))}
            />
            <Button type="submit" className="primary-button" fullWidth>Войти</Button>
          </form>
        </div>
      </div>
    </main>
  )
}
