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
