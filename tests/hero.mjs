import assert from 'node:assert/strict'
import path from 'node:path'
import { expect } from '@playwright/test'

export async function verifyHero({
  page,
  phone,
  animated,
  url,
  output,
  checks,
}) {
  await phone.setViewportSize({ width: 390, height: 844 })
  await Promise.all(
    [page, phone, animated].map((screen) =>
      screen.goto(url, { waitUntil: 'networkidle' }),
    ),
  )
  const links = page.locator('.orbit-domain')
  const skills = [
    'NLP',
    'OpenCV',
    'Spring Boot',
    'AWS',
    'FastAPI',
    'Algorithms',
  ]
  await expect(links).toHaveCount(skills.length)
  for (const [i, skill] of skills.entries()) {
    await links.nth(i).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByLabel('Filter projects')).toHaveValue(skill)
    await expect(page).toHaveURL(/#projects$/)
    await page.getByRole('link', { name: 'Back to top', exact: true }).click()
  }
  const touch = phone.locator('.mobile-domains a').last()
  await touch.scrollIntoViewIfNeeded()
  await touch.tap()
  await expect(phone.getByLabel('Filter projects')).toHaveValue('Algorithms')
  await expect(phone).toHaveURL(/#projects$/)
  const front = animated.locator('.orbit-domain > path').first()
  const before = await front.getAttribute('d')
  await animated.locator('.portrait-art').hover({ position: { x: 20, y: 65 } })
  await expect.poll(() => front.getAttribute('d')).not.toBe(before)
  const still = await links.first().locator(':scope > path').getAttribute('d')
  await page.locator('.portrait-art').hover()
  assert.equal(await links.first().locator(':scope > path').getAttribute('d'), still)
  await animated.setViewportSize({ width: 1440, height: 810 })
  await animated.evaluate(() => window.scrollTo(0, 0))
  await animated.mouse.move(30, 60)
  await animated.screenshot({
    path: path.join(output, 'cinematic-desktop.png'),
  })
  for (const [fraction, name] of [
    [0.29, 'hero-scroll'],
    [0.78, 'hero-to-stack'],
  ]) {
    await animated.evaluate(
      (f) => window.scrollTo({ top: innerHeight * f, behavior: 'instant' }),
      fraction,
    )
    await expect
      .poll(() =>
        animated
          .locator('#home')
          .evaluate((el) => +el.style.getPropertyValue('--travel')),
      )
      .toBeGreaterThan(0.25)
    await animated.screenshot({ path: path.join(output, name + '.png') })
  }
  const lostContext = await animated.locator('.portrait-art canvas').evaluate((canvas) => {
    const ext = canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')
    if (ext) ext.loseContext()
    return Boolean(ext)
  })
  if (lostContext) {
    await expect(animated.locator('.portrait-art')).toHaveAttribute('data-renderer', 'canvas')
    await expect(animated.getByRole('button', { name: 'Photograph', exact: true })).toBeEnabled()
  }
  checks.push(
    'Six keyboard orbital destinations, touch ribbon scrolling, live perspective projection, reduced-motion stability and stack transition',
  )
}
