import { test, expect } from '@playwright/test'

test('после перезагрузки привычка остаётся выполненной в плане на сегодня', async ({ page, baseURL }) => {
  const name = 'Прочитать десять страниц'
  await page.goto(baseURL)
  await page.getByLabel('Логин').fill('demo')
  await page.getByLabel(/^Пароль/).fill('demo-only')
  await page.getByRole('button', { name: 'Войти' }).click()

  await page.getByRole('button', { name: 'Создать привычку' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Название').fill(name)
  await dialog.getByRole('button', { name: 'Создать', exact: true }).click()

  const today = page.getByRole('region', { name: 'Сегодня', exact: true })
  const habit = today.getByRole('button', { name, exact: true })
  const checkbox = today.getByRole('checkbox', { name: 'Отметить «' + name + '»' })
  await expect(habit).toBeVisible()
  await expect(checkbox).not.toBeChecked()
  await checkbox.check()
  await expect(checkbox).toBeChecked()

  await page.reload()
  await expect(habit).toBeVisible()
  await expect(checkbox).toBeChecked()
})

async function enterProfile(page, login) {
  await page.getByLabel('Логин').fill(login)
  await page.getByLabel(/^Пароль/).fill('demo-only')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page.getByRole('region', { name: 'Сегодня', exact: true })).toBeVisible()
}

async function addHabit(page, name) {
  await page.getByRole('button', { name: 'Создать привычку' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Название').fill(name)
  await dialog.getByRole('button', { name: 'Создать', exact: true }).click()
  await expect(page.getByRole('button', { name, exact: true })).toBeVisible()
}

test('в одной вкладке профили видят только свои привычки и сохраняют отметки', async ({ page, baseURL }) => {
  await page.goto(baseURL)
  const exit = page.getByRole('button', { name: 'Выйти' })
  const first = 'Читать книгу'
  const second = 'Пить воду'
  const checkbox = page.getByRole('checkbox', { name: 'Отметить «' + first + '»' })

  await enterProfile(page, 'user1')
  await addHabit(page, first)
  await checkbox.check()
  await expect(checkbox).toBeChecked()

  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 800 })
    await page.evaluate(() => document.fonts.ready.then(() => true))
    await expect(exit).toBeInViewport({ ratio: 1 })
    await exit.click({ trial: true })
    const date = await page.locator('header time').boundingBox()
    const button = await exit.boundingBox()
    expect(button.x >= date.x + date.width || button.y >= date.y + date.height).toBe(true)
  }

  await exit.click()
  await enterProfile(page, 'user2')
  await expect(page.getByText(first, { exact: true })).toHaveCount(0)
  await expect(checkbox).toHaveCount(0)
  await addHabit(page, second)
  await exit.click()

  await enterProfile(page, 'user1')
  await expect(page.getByText(second, { exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: first, exact: true })).toBeVisible()
  await expect(checkbox).toBeChecked()
})

test('при ошибке выхода приложение скрывает привычки и предупреждает о восстановлении профиля', async ({ page, baseURL }) => {
  await page.goto(baseURL)
  await enterProfile(page, 'user1')
  await addHabit(page, 'Зарядка')
  await page.evaluate(() => {
    const remove = Storage.prototype.removeItem
    Storage.prototype.removeItem = function (key) {
      if (this === sessionStorage) throw new DOMException('Storage unavailable', 'SecurityError')
      return remove.call(this, key)
    }
  })
  await page.getByRole('button', { name: 'Выйти' }).click()
  await expect(page.getByLabel('Логин')).toBeVisible()
  await expect(page.getByText('Зарядка', { exact: true })).toHaveCount(0)
  await expect(page.getByText(/Выход мог не завершиться.*профиль может восстановиться/)).toBeVisible()
})
