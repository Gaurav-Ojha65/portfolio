import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const url = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4185'
const output = path.resolve(process.env.SCREENSHOT_DIR || 'docs/preview')
await mkdir(output, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const runtimeErrors = []
const checks = []
const axeIssues = []

async function visit(context) {
  const page = await context.newPage()
  page.on('pageerror', (error) => runtimeErrors.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') runtimeErrors.push(msg.text())
  })
  page.on('requestfailed', (req) =>
    runtimeErrors.push(req.url() + ' ' + req.failure()?.errorText),
  )
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page
    .locator('.project-preview img')
    .evaluateAll((images) => Promise.all(images.map((img) => img.decode())))
  return page
}
async function audit(page, label) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  for (const v of results.violations) {
    axeIssues.push({
      state: label,
      id: v.id,
      targets: v.nodes.map((n) => ({
        target: n.target,
        message: n.failureSummary,
      })),
    })
  }
  checks.push(label + ' accessibility scan')
}
async function fits(page, width) {
  const actual = await page.evaluate(() => document.documentElement.scrollWidth)
  if (actual > width + 1) {
    const overflowing = await page.locator('body *').evaluateAll(
      (els, maximum) =>
        els
          .filter((el) => el.getBoundingClientRect().right > maximum + 1)
          .map((el) => [
            el.tagName,
            el.classList.value,
            Math.round(el.getBoundingClientRect().right),
          ])
          .slice(0, 20),
      width,
    )
    throw new Error(
      'Horizontal overflow at ' + width + 'px: ' + JSON.stringify(overflowing),
    )
  }
}

try {
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 1120 },
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await visit(desktop)
  await fits(page, 1440)
  await page.screenshot({ path: path.join(output, 'desktop.png') })
  await page.screenshot({
    path: path.join(output, 'desktop-full.png'),
    fullPage: true,
  })
  await audit(page, 'Desktop homepage')
  const input = page.getByRole('button', { name: 'Input 1', exact: true })
  const networkBefore = await page.locator('.neural-readout output').innerText()
  await input.focus()
  await page.keyboard.press('Space')
  await expect(input).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.neural-readout output')).not.toHaveText(
    networkBefore,
  )
  checks.push('Neural network toggles and recomputes its output')
  await expect(page.locator('.project-card')).toHaveCount(4)
  await page.getByRole('button', { name: 'View all 6' }).click()
  await expect(page.locator('.project-card')).toHaveCount(6)
  for (const card of await page.locator('.project-card').all()) {
    await card.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Close project details' }),
    ).toBeFocused()
    assert.ok(
      await page
        .locator('.detail-image img')
        .evaluate((img) => img.complete && img.naturalWidth > 0),
    )
    await expect(
      page.getByRole('link', { name: 'Repository', exact: true }),
    ).toHaveAttribute('href', /^https:\/\/github\.com\/Gaurav-Ojha65\//)
    if ((await card.textContent()).includes('Mortgage'))
      await audit(page, 'Project dialog')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(card).toBeFocused()
  }
  await page.getByRole('button', { name: /^Infrastructure Cloud/ }).click()
  await expect(page.locator('.project-card')).toHaveCount(1)
  await page.locator('.project-card').click()
  await page
    .getByRole('button', { name: 'Find projects using Terraform' })
    .click()
  await expect(page.getByRole('heading', { name: 'Terraform.' })).toBeVisible()
  await page.getByRole('button', { name: 'Clear filter' }).click()
  await expect(page.locator('.project-card')).toHaveCount(6)
  checks.push(
    'All six case studies, keyboard dismissal, focus restoration, discipline and skill filtering',
  )
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Résumé' }).click()
  const download = await downloadPromise
  assert.equal(download.suggestedFilename(), 'Gaurav_Ojha_Resume.docx')
  assert.equal(
    (await readFile(await download.path())).subarray(0, 2).toString(),
    'PK',
  )
  await page.getByRole('button', { name: 'Copy email address' }).click()
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    'gauravojhavaranasi@gmail.com',
  )
  await expect(
    page.getByRole('link', {
      name: 'gauravojhavaranasi@gmail.com',
      exact: true,
    }),
  ).toHaveAttribute('href', 'mailto:gauravojhavaranasi@gmail.com')
  checks.push('Résumé file download, clipboard copy, email composition link')
  await page.getByRole('slider', { name: /Feature X/ }).press('Home')
  await page.getByRole('slider', { name: /Feature Y/ }).press('Home')
  await expect(page.locator('.glab-result:visible')).toContainText('Class A')
  await page.getByRole('slider', { name: /Feature X/ }).press('End')
  await page.getByRole('slider', { name: /Feature Y/ }).press('End')
  await expect(page.locator('.glab-result:visible')).toContainText('Class B')
  await page.getByRole('tab', { name: 'ML classifier' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Cloud routing' })).toBeFocused()
  await page.getByRole('button', { name: /Zone A/ }).click()
  await expect(page.locator('.glab-result:visible')).toContainText(
    '20 unserved',
  )
  await page.getByRole('button', { name: /Zone B/ }).click()
  await expect(page.locator('.glab-result:visible')).toContainText(
    '80 unserved',
  )
  await audit(page, 'Cloud routing')
  await page.getByRole('tab', { name: 'Banker’s algorithm' }).click()
  for (let i = 0; i < 5; i++)
    await page.getByRole('button', { name: 'Run next step' }).click()
  await expect(page.locator('.glab-result:visible')).toContainText(
    'Safe sequence found',
  )
  await page.getByRole('button', { name: 'Reset' }).click()
  await page.getByRole('button', { name: '0 · 1 · 0' }).click()
  await expect(page.locator('.glab-result:visible')).toContainText(
    'No safe sequence',
  )
  await audit(page, 'Banker safety check')
  checks.push(
    'Classifier voting, traffic failover, safe and unsafe resource allocations',
  )
  await desktop.close()
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const phone = await visit(mobile)
  await fits(phone, 390)
  await phone.screenshot({ path: path.join(output, 'mobile.png') })
  await phone.screenshot({
    path: path.join(output, 'mobile-full.png'),
    fullPage: true,
  })
  await phone.getByRole('button', { name: 'Open navigation' }).click()
  await audit(phone, 'Mobile navigation')
  await phone
    .getByRole('navigation')
    .getByRole('link', { name: 'Projects' })
    .click()
  await expect(phone).toHaveURL(/#projects$/)
  await expect(
    phone.getByRole('button', { name: 'Open navigation' }),
  ).toHaveAttribute('aria-expanded', 'false')
  await phone.locator('.project-card').first().click()
  await audit(phone, 'Mobile project dialog')
  await phone.getByRole('button', { name: 'Close project details' }).click()
  for (const width of [320, 360, 700, 768, 1024]) {
    await phone.setViewportSize({ width, height: 844 })
    await fits(phone, width)
  }
  checks.push(
    'Mobile navigation, touch case study, overflow checks from 320px to 1440px',
  )
  await mobile.close()

  const motion = await browser.newContext({
    viewport: { width: 1280, height: 880 },
    reducedMotion: 'no-preference',
  })
  const animated = await visit(motion)
  const stage = animated.locator('.portrait-stage')
  await stage.hover({ position: { x: 40, y: 40 } })
  assert.notEqual(
    await stage.evaluate((el) => el.style.getPropertyValue('--px')),
    '0',
  )
  await animated.getByRole('link', { name: 'Explore lab' }).click()
  await expect(animated).toHaveURL(/#lab$/)
  await expect(
    animated.getByRole('tab', { name: 'ML classifier' }),
  ).toBeInViewport()
  await animated
    .getByRole('navigation')
    .getByRole('link', { name: 'About' })
    .click()
  await expect(
    animated.getByRole('navigation').getByRole('link', { name: 'About' }),
  ).toHaveAttribute('aria-current', 'location')
  await animated.goBack()
  await expect(animated).toHaveURL(/#lab$/)
  await motion.close()
  checks.push('Pointer depth, animated section navigation and browser history')

  const fast = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
  })
  const perf = await fast.newPage()
  const cdp = await fast.newCDPSession(perf)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 100,
    downloadThroughput: 200000,
    uploadThroughput: 90000,
  })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await perf.addInitScript(() => {
    window.vitals = { lcp: 0, cls: 0 }
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.vitals.lcp = e.startTime
    }).observe({ type: 'largest-contentful-paint', buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!e.hadRecentInput) window.vitals.cls += e.value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  await perf.goto(url, { waitUntil: 'networkidle' })
  await expect(perf.getByRole('heading', { level: 1 })).toBeVisible()
  await perf.evaluate(() => document.fonts.ready)
  const timings = await perf.evaluate(() => ({
    ...window.vitals,
    requestCount: performance.getEntriesByType('resource').length,
    transferBytes: performance
      .getEntriesByType('resource')
      .reduce((sum, r) => sum + r.transferSize, 0),
  }))
  console.log(
    JSON.stringify({ checks, timings, axeIssues, runtimeErrors }, null, 2),
  )
  assert.ok(
    timings.lcp > 0 && timings.lcp <= 4000,
    'Throttled mobile LCP above 4s or missing',
  )
  assert.ok(timings.cls <= 0.1, 'Layout shift above 0.1')
  assert.equal(axeIssues.length, 0, 'Accessibility violations')
  assert.deepEqual(runtimeErrors, [])
} finally {
  await browser.close()
}
