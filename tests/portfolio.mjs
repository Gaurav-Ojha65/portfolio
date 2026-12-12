import assert from 'node:assert/strict'
import { verifyHero } from './hero.mjs'
import { verifyContent } from './content.mjs'
import { verifySeoAndProduction } from './seo.mjs'
import { verifyV4StageA } from './v4.mjs'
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
    .locator('.preview-image')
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
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const [page, phone] = await Promise.all([visit(desktop), visit(mobile)])
  for (const [screen, name] of [
    [page, 'desktop'],
    [phone, 'mobile'],
  ]) {
    await expect(screen.locator('.portrait-art')).toHaveClass(/is-ready/)
    await fits(screen, screen.viewportSize().width)
    assert.equal(
      await screen
        .locator('.name-line')
        .first()
        .evaluate((el) => getComputedStyle(el).clipPath),
      'none',
    )
    await screen.screenshot({ path: path.join(output, name + '.png') })
    await screen.evaluate(() =>
      Promise.all(
        [...document.querySelectorAll('#certifications img')].map((img) =>
          img.complete && img.naturalWidth > 0
            ? img.decode().catch(() => {})
            : new Promise((resolve) => {
                img.addEventListener(
                  'load',
                  () => img.decode().catch(() => {}).finally(resolve),
                  { once: true },
                )
                img.addEventListener('error', resolve, { once: true })
                window.setTimeout(resolve, 2500)
              }),
        ),
      ),
    )
    await screen.screenshot({
      path: path.join(output, name + '-full.png'),
      fullPage: true,
    })
  }
  const portrait = page.locator('.portrait-art')
  const renderer = await portrait.getAttribute('data-renderer')
  assert.match(renderer, /^(webgl|canvas)$/)
  const original = await portrait.screenshot()
  await page.getByRole('button', { name: '3D relief' }).click()
  await page.getByRole('slider', { name: 'Turn portrait' }).press('End')
  assert.equal(
    await page.getByRole('slider', { name: 'Turn portrait' }).inputValue(),
    '38',
  )
  assert.equal((await portrait.screenshot()).equals(original), false)
  await page.screenshot({ path: path.join(output, 'portrait-relief.png') })
  await page.getByRole('button', { name: 'Photograph', exact: true }).click()
  await expect(page.getByRole('slider', { name: 'Turn portrait' })).toHaveCount(
    0,
  )
  checks.push(
    'Photograph and interactive luminance relief (' +
      renderer +
      '), keyboard orbit, mode restoration',
  )
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Journey' })
    .click()
  await page.getByRole('button', { name: 'Cloud foundations', exact: true }).click()
  await expect(page.locator('#about .journey-stage-counter')).toHaveText('03 / 06')
  await page.locator('#about').screenshot({ path: path.join(output, 'journey.png') })
  const certificate = page.locator(
    "#about .journey-chapter[data-active='true'] a[href='/certs/cloud-fundamentals.png']",
  )
  assert.equal(
    (
      await page.request.get(
        await certificate
          .getAttribute('href')
          .then((h) => new URL(h, url).href),
      )
    ).status(),
    200,
  )
  await page
    .getByRole('button', { name: 'Next journey chapter', exact: true })
    .click()
  await expect(page.locator('#about .journey-stage-counter')).toHaveText('04 / 06')
  await page
    .getByRole('button', { name: 'Previous journey chapter', exact: true })
    .click()
  await expect(page.locator('#about .journey-stage-counter')).toHaveText('03 / 06')
  await page.getByRole('link', { name: 'Back to top', exact: true }).click()
  await audit(page, 'Desktop homepage')
  await audit(phone, 'Mobile homepage')
  await page.getByRole('link', { name: 'Explore projects' }).click()
  const entries = page
    .getByRole('group', { name: 'Project index' })
    .getByRole('button')
  const studies = [
    ['CivicResolve AI', 'civicresolve-ai'],
    ['Mortgage AI', 'mortgage-ai'],
    ['ASL Gesture Studio', 'asl-gesture-studio'],
    ['Three-tier AWS', 'three-tier-aws'],
    ['CollegeFind', 'collegefind'],
    ['Deadlock Toolkit', 'deadlock-toolkit'],
  ]
  await expect(entries).toHaveCount(studies.length)
  await expect(
    page.getByRole('navigation').getByRole('link', { name: 'Projects' }),
  ).toHaveAttribute('aria-current', 'location')
  await page.screenshot({ path: path.join(output, 'projects.png') })

  // Interactive domain visuals on flagship showcase stages
  const projectsSec = page.locator('#projects')
  await projectsSec.getByRole('button', { name: 'Credit report', exact: true }).click()
  await expect(projectsSec.getByText('Credit reporting · Bureau error')).toBeVisible()
  await projectsSec.getByRole('button', { name: 'Test HTTP 409', exact: true }).click()
  await expect(
    projectsSec.getByText('HTTP 409 Conflict', { exact: true }),
  ).toBeVisible()
  await projectsSec.screenshot({ path: path.join(output, 'projects-civic.png') })

  await entries.nth(1).click()
  await projectsSec.getByRole('button', { name: '10k Monte Carlo', exact: true }).click()
  await projectsSec.getByRole('button', { name: 'Apply rate shock', exact: true }).click()
  await expect(projectsSec.getByText(/rightward across 10k paths/)).toBeVisible()
  await projectsSec.screenshot({ path: path.join(output, 'projects-mortgage.png') })

  await entries.nth(2).click()
  const aslSvg = projectsSec.locator('.asl-mini-svg')
  await expect(aslSvg.locator('circle')).toHaveCount(21)
  const tipBefore = await aslSvg.locator('circle').nth(8).getAttribute('cx')
  await projectsSec.getByRole('button', { name: '+34°', exact: true }).click()
  assert.notEqual(tipBefore, await aslSvg.locator('circle').nth(8).getAttribute('cx'))
  await projectsSec.screenshot({ path: path.join(output, 'projects-asl.png') })

  for (const [i, [name, slug]] of studies.entries()) {
    const row = entries.nth(i)
    await row.click()
    await expect(row).toHaveAttribute('aria-pressed', 'true')
    const opener = page.getByRole('link', {
      name: 'Open ' + name + ' case study',
    })
    await opener.click()
    await expect(page).toHaveURL(new RegExp(`/projects/${slug}$`))
    await expect(
      page.getByRole('heading', { level: 1, name, exact: true }),
    ).toBeVisible()
    await page.locator('.case-hero-frame img').evaluate((img) => img.decode())
    await expect(
      page.getByRole('link', { name: 'Source code repository' }),
    ).toHaveAttribute('href', /^https:\/\/github\.com\/Gaurav-Ojha65\//)
    await expect(
      page.getByRole('link', { name: 'Primary technical evidence' }),
    ).toHaveAttribute('href', /\/blob\//)
    await expect(
      page.getByRole('link', { name: 'Live project deployment' }),
    ).toHaveCount(['Mortgage AI', 'ASL Gesture Studio'].includes(name) ? 1 : 0)
    if (!i) {
      await page.getByRole('button', { name: 'Share project URL' }).click()
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        new URL('/projects/' + slug, url).href,
      )
      await audit(page, 'Project case study')
      await page.screenshot({ path: path.join(output, 'case-study-civic.png') })
    }
    await page.keyboard.press('Escape')
    await expect(page).not.toHaveURL(/\/projects\//)
    await expect(opener).toBeFocused()
  }

  // Verify direct URL visits, HTTP 200 static routes, page reload and browser history
  for (const [, slug] of studies) {
    const res = await page.request.get(url + '/projects/' + slug)
    assert.equal(res.status(), 200)
  }
  await page.goto(url + '/projects/civicresolve-ai', { waitUntil: 'networkidle' })
  await expect(
    page.getByRole('heading', { level: 1, name: 'CivicResolve AI' }),
  ).toBeVisible()
  await page.reload({ waitUntil: 'networkidle' })
  await expect(
    page.getByRole('heading', { level: 1, name: 'CivicResolve AI' }),
  ).toBeVisible()
  await page.getByRole('link', { name: /Next case study/ }).click()
  await expect(page).toHaveURL(/\/projects\/mortgage-ai$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/projects\/civicresolve-ai$/)
  await page
    .getByRole('banner')
    .getByRole('button', { name: 'Return to portfolio' })
    .click()
  await expect(page).not.toHaveURL(/\/projects\//)
  await page.getByRole('link', { name: 'Explore projects' }).click()

  await entries.last().press('Home')
  await entries.first().press('ArrowDown')
  await expect(entries.nth(1)).toBeFocused()
  await expect(entries.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Next project', exact: true }).click()
  await expect(entries.nth(2)).toHaveAttribute('aria-pressed', 'true')
  await page
    .getByRole('button', { name: 'Previous project', exact: true })
    .click()
  await expect(entries.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await page.getByLabel('Filter projects').selectOption('Infrastructure')
  await expect(entries).toHaveCount(1)
  await page
    .getByRole('link', { name: /Read case study for Three-tier AWS/ })
    .click()
  await page.getByRole('button', { name: 'Terraform' }).click()
  await expect(page.getByLabel('Filter projects')).toHaveValue('Terraform')
  await expect(
    page.getByRole('button', { name: 'Next project', exact: true }),
  ).toBeDisabled()
  await page.getByRole('button', { name: 'Clear filter' }).click()
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Skills' })
    .click()
  await page
    .locator('#skills')
    .getByRole('button', { name: 'Python', exact: true })
    .click()
  await expect(page.getByLabel('Filter projects')).toHaveValue('Python')
  await expect(entries).toHaveCount(3)
  await page.getByRole('button', { name: 'Clear filter' }).click()
  await expect(entries).toHaveCount(6)
  await page.getByLabel('Filter projects').selectOption('Infrastructure')
  await page
    .getByRole('link', { name: /Read case study for Three-tier AWS/ })
    .click()
  await page.getByRole('button', { name: /Simulate zone failover/ }).first().click()
  await expect(page).toHaveURL(/#experiments$/)
  await expect(
    page.getByRole('tab', { name: 'Cloud routing' }),
  ).toHaveAttribute('aria-selected', 'true')
  await page.getByRole('button', { name: 'Clear filter' }).click()
  checks.push(
    'Six screenshots and evidence links, live links, dedicated case study URLs and focus restoration, index navigation, discipline and skill filters',
  )
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Résumé', exact: true }).click()
  const download = await downloadPromise
  assert.equal(download.suggestedFilename(), 'Gaurav.pdf')
  assert.equal(
    (await readFile(await download.path())).subarray(0, 5).toString(),
    '%PDF-',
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
  assert.deepEqual(
    await readFile(await download.path()),
    await readFile('public/assets/Gaurav.pdf'),
  )
  await verifyContent({ page, phone, url, output, audit, checks })
  checks.push('Résumé file download, clipboard copy, email composition link')

  const result = page.getByRole('tabpanel').getByRole('status')
  await page.getByRole('tab', { name: 'Resource safety' }).click()
  const model = page.getByRole('img', { name: /Rotatable model/ })
  await expect(model).toHaveAttribute('aria-label', /A 3, B 3, C 2/)
  const angle = page.getByRole('slider', { name: 'View angle' })
  const pointList = () =>
    model.locator('polygon').first().getAttribute('points')
  const initialPoints = await pointList()
  await angle.press('ArrowRight')
  assert.notEqual(initialPoints, await pointList())
  await model.scrollIntoViewIfNeeded()
  const box = await model.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2)
  await page.mouse.up()
  assert.notEqual(await angle.inputValue(), '-21')
  await page.getByRole('button', { name: 'Run next step' }).click()
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Experiments' })
    .click()
  await expect(
    page.getByRole('navigation').getByRole('link', { name: 'Experiments' }),
  ).toHaveAttribute('aria-current', 'location')
  await page.screenshot({ path: path.join(output, 'experiments.png') })
  await expect(model).toHaveAttribute('aria-label', /A 5, B 3, C 2/)
  await expect(model.locator('[data-released]')).toHaveCount(2)
  await expect(page.getByRole('tabpanel').locator('.banker-proc-chip')).toHaveCount(5)
  await expect(page.getByRole('tabpanel').locator('.lab-companion-card')).toContainText(
    'P3 remaining Need',
  )
  await page.getByText('Inspect process allocations', { exact: true }).click()
  await expect(
    page.getByRole('rowheader', { name: 'P1', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Previous step' }).click()
  for (let i = 0; i < 5; i++)
    await page.getByRole('button', { name: 'Run next step' }).click()
  await expect(result).toContainText('Safe sequence found')
  await expect(page.locator('.glab-sequence')).toContainText(
    'P1 → P3 → P0 → P2 → P4',
  )
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await page.getByLabel('Edit available A').fill('9')
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await page.getByRole('button', { name: '0 · 1 · 0' }).click()
  await expect(result).toContainText('No safe sequence')
  await expect(page.getByRole('tabpanel').locator('.banker-fit-bar.is-shortage')).toContainText('Shortage check')
  await page.getByRole('tab', { name: 'ML classifier' }).click()
  await page.getByRole('slider', { name: /Feature X/ }).press('Home')
  await page.getByRole('slider', { name: /Feature Y/ }).press('Home')
  await expect(result).toContainText('Class A')
  await page.getByRole('slider', { name: /Feature X/ }).press('End')
  await page.getByRole('slider', { name: /Feature Y/ }).press('End')
  await expect(result).toContainText('Class B')
  await page.getByRole('slider', { name: /Neighbors/ }).press('End')
  await expect(result).toContainText('of 9 votes')
  await page.getByRole('button', { name: 'Voter list & model note' }).click()
  await expect(page.locator('.lab-vote-chip').first()).toBeVisible()
  await expect(page.getByRole('tabpanel').locator('.knn-radius-ring')).toBeVisible()
  await expect(page.getByRole('tabpanel').locator('.knn-ranked-list li')).toHaveCount(5)
  await page.getByRole('button', { name: 'Boundary field' }).click()
  await page.getByRole('button', { name: 'Boundary field' }).click()
  await page.getByRole('button', { name: 'Nonlinear crescent' }).click()
  await expect(page.getByRole('tabpanel').locator('.knn-ranked-list li')).toHaveCount(5)
  await page.getByRole('button', { name: 'Overlapping clusters' }).click()
  await audit(page, 'Classifier')
  await page.getByRole('tab', { name: 'ML classifier' }).press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Cloud routing' })).toBeFocused()
  await expect(model).toHaveAttribute('aria-label', /Zone A 40, Zone B 40/)
  await page.getByRole('button', { name: /Zone A/ }).click()
  await expect(result).toContainText('20 unserved')
  await expect(page.getByRole('tabpanel').locator('.routing-util-wrap')).toContainText('100%')
  await expect(model).toHaveAttribute(
    'aria-label',
    /Zone A 0 offline, Zone B 60/,
  )
  await page.getByRole('button', { name: /Zone B/ }).click()
  await expect(result).toContainText('80 unserved')
  await page.getByRole('button', { name: 'Reset routing', exact: true }).click()
  await expect(result).toContainText('0 unserved')
  await audit(page, 'Cloud routing')
  await page.getByRole('tab', { name: 'Neural network' }).click()
  const before = await result.innerText()
  const input = page.getByRole('button', { name: /^Input 1/ })
  await input.press('Space')
  await expect(input).toHaveAttribute('aria-pressed', 'false')
  assert.notEqual(await result.innerText(), before)
  await page.getByRole('button', { name: 'Inspect H2', exact: true }).click()
  await page.getByRole('slider', { name: 'H2 output weight' }).fill('1.5')
  await page.locator('#experiments').screenshot({ path: path.join(output, 'lab-neural.png') })
  await expect(page.getByRole('tabpanel').locator('.neural-contrib-item')).toHaveCount(4)
  await expect(page.getByRole('tabpanel').locator('.nn-sigmoid-plot')).toBeVisible()
  await page.getByRole('button', { name: 'Reset network', exact: true }).click()
  await audit(page, 'Neural network')
  checks.push(
    'Spatial orbit by mouse and keys, both safety outcomes, reversible allocation steps, k-NN voting, failover and neural activations',
  )
  await phone.getByRole('link', { name: 'Back to top', exact: true }).tap()
  await phone.getByRole('button', { name: 'Open navigation' }).tap()
  await audit(phone, 'Mobile navigation')
  await phone
    .getByRole('navigation')
    .getByRole('link', { name: 'Projects' })
    .tap()
  await expect(phone).toHaveURL(/#projects$/)
  await phone.locator('#projects').screenshot({ path: path.join(output, 'mobile-projects.png') })
  await expect(
    phone.getByRole('button', { name: 'Open navigation' }),
  ).toHaveAttribute('aria-expanded', 'false')
  await phone.getByLabel('Select project').selectOption('asl')
  await phone.getByRole('button', { name: 'Next project', exact: true }).tap()
  await expect(phone.getByLabel('Select project')).toHaveValue('aws')
  const touchClient = await mobile.newCDPSession(phone)
  const preview = phone.locator('.preview-surface')
  await preview.scrollIntoViewIfNeeded()
  const area = await preview.boundingBox()
  const y = area.y + area.height * 0.55
  for (const [i, x] of [0.8, 0.65, 0.5, 0.35, 0.15].entries())
    await touchClient.send('Input.dispatchTouchEvent', {
      type: i === 0 ? 'touchStart' : 'touchMove',
      touchPoints: [{ x: area.x + area.width * x, y }],
    })
  await touchClient.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await expect(phone.getByLabel('Select project')).toHaveValue('college')
  await expect(phone).not.toHaveURL(/\/projects\//)
  await phone
    .getByRole('link', { name: /Read case study for CollegeFind/ })
    .tap()
  await expect(phone).toHaveURL(/\/projects\/collegefind$/)
  await audit(phone, 'Mobile case study')
  await phone
    .getByRole('banner')
    .getByRole('button', { name: 'Return to portfolio' })
    .tap()
  await expect(phone).not.toHaveURL(/\/projects\//)
  await phone.getByRole('button', { name: 'Open navigation' }).tap()
  await phone
    .getByRole('navigation')
    .getByRole('link', { name: 'Experiments' })
    .tap()
  await phone.getByRole('button', { name: 'Run next step' }).tap()
  await expect(phone.getByRole('tabpanel').getByRole('status')).toContainText(
    '5 / 3 / 2',
  )
  for (const width of [320, 360, 650, 651, 700, 760, 768, 820, 821, 1024]) {
    await phone.setViewportSize({ width, height: 844 })
    await fits(phone, width)
  }
  checks.push(
    'Phone navigation, project picker, touch case study and resource model, layout from 320 to 1440 pixels',
  )
  const motion = await browser.newContext({
    viewport: { width: 1280, height: 880 },
    reducedMotion: 'no-preference',
  })
  const animated = await visit(motion)
  const stage = animated.locator('.portrait-stage')
  await stage.hover({ position: { x: 30, y: 30 } })
  assert.ok(
    Math.abs(
      await stage.evaluate((el) =>
        parseFloat(el.style.getPropertyValue('--dx')),
      ),
    ) > 0.1,
  )
  await animated.getByRole('link', { name: 'Visit experiments' }).click()
  await expect(animated).toHaveURL(/#experiments$/)
  await expect(
    animated.getByRole('tab', { name: 'Resource safety' }),
  ).toBeInViewport()
  await animated
    .getByRole('navigation')
    .getByRole('link', { name: 'Skills' })
    .click()
  await expect(
    animated.getByRole('navigation').getByRole('link', { name: 'Skills' }),
  ).toHaveAttribute('aria-current', 'location')
  await animated.goBack()
  await expect(animated).toHaveURL(/#experiments$/)
  await animated.goto(url + '/#lab')
  await expect(
    animated.getByRole('tab', { name: 'Resource safety' }),
  ).toBeInViewport()

  // Allow any navigation view-transition animations to complete before testing scroll-pinned interactions
  await animated.evaluate(() =>
    Promise.all(
      document
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.pseudoElement)
        .map((a) => a.finished),
    ),
  )

  // Verify horizontal forward and reverse scrolling inside Selected Projects
  const animProjects = animated.locator('#projects')
  await expect(animProjects).toHaveClass(/is-pinned-gallery/)
  const projGeo = await animProjects.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return {
      top: r.top + window.scrollY,
      span: Math.max(1, el.offsetHeight - window.innerHeight),
    }
  })
  await animated.evaluate((y) => window.scrollTo(0, y), Math.round(projGeo.top + 8))
  await expect(
    animProjects.getByRole('group', { name: 'Project index' }).getByRole('button').nth(0),
  ).toHaveAttribute('aria-pressed', 'true')
  await animated.evaluate(
    (y) => window.scrollTo(0, y),
    Math.round(projGeo.top + projGeo.span * 0.42),
  )
  await expect(
    animProjects.getByRole('group', { name: 'Project index' }).getByRole('button').nth(2),
  ).toHaveAttribute('aria-pressed', 'true')
  await animated.evaluate(
    (y) => window.scrollTo(0, y),
    Math.round(projGeo.top + projGeo.span * 0.2),
  )
  await expect(
    animProjects.getByRole('group', { name: 'Project index' }).getByRole('button').nth(1),
  ).toHaveAttribute('aria-pressed', 'true')

  // Verify scroll-driven chronological progression & reverse scrolling in Engineering Journey
  const animAbout = animated.locator('#about')
  const aboutGeo = await animAbout.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return {
      top: r.top + window.scrollY,
      height: el.offsetHeight,
    }
  })
  await animated.evaluate(
    (y) => window.scrollTo(0, y),
    Math.round(aboutGeo.top + aboutGeo.height * 0.72),
  )
  await expect(animAbout.locator('.journey-stage-counter')).toHaveText(
    /0[456] \/ 06/,
  )
  await animated.evaluate((y) => window.scrollTo(0, y), Math.round(aboutGeo.top + 36))
  await expect(animAbout.locator('.journey-stage-counter')).toHaveText(
    /0[12] \/ 06/,
  )
  await audit(animated, 'Engineering journey scroll')

  // Verify scroll-driven pinned 3D certificate stack & reverse scrolling
  const animCreds = animated.locator('#certifications')
  await expect(animCreds).toHaveClass(/is-pinned-certs/)
  const certGeo = await animCreds.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return {
      top: r.top + window.scrollY,
      span: Math.max(1, el.offsetHeight - window.innerHeight),
    }
  })
  await animated.evaluate((y) => window.scrollTo(0, y), Math.round(certGeo.top + 8))
  await expect(animCreds.locator('.cert-counter')).toHaveText('01 / 10')
  await expect(animCreds.locator('.cert-plaque h3')).toHaveText(
    'Privacy and Security in Online Social Media',
  )
  await animated.evaluate(
    (y) => window.scrollTo(0, y),
    Math.round(certGeo.top + certGeo.span * (5 / 9)),
  )
  await expect(animCreds.locator('.cert-counter')).toHaveText('06 / 10')
  await expect(animCreds.locator('.cert-plaque h3')).toHaveText('Gen AI NASSCOM')
  await animated.evaluate(
    (y) => window.scrollTo(0, y),
    Math.round(certGeo.top + certGeo.span),
  )
  await expect(animCreds.locator('.cert-counter')).toHaveText('10 / 10')
  await expect(animCreds.locator('.cert-plaque h3')).toHaveText(
    'Interview Skills',
  )
  // Reverse scroll restores previous certificate
  await animated.evaluate(
    (y) => window.scrollTo(0, y),
    Math.round(certGeo.top + certGeo.span / 9),
  )
  await expect(animCreds.locator('.cert-counter')).toHaveText('02 / 10')
  await expect(animCreds.locator('.cert-plaque h3')).toHaveText(
    'Agentic AI Certified Foundations Associate',
  )
  await animated
    .getByRole('button', { name: 'Next certificate', exact: true })
    .click()
  await expect(animCreds.locator('.cert-counter')).toHaveText('03 / 10')
  await animCreds
    .locator('.cert-direct-strip')
    .getByRole('button', { name: '06', exact: true })
    .click()
  await expect(animCreds.locator('.cert-counter')).toHaveText('06 / 10')
  await animated.waitForFunction(
    (expectedTop) => Math.abs(window.scrollY - expectedTop) < 8,
    Math.round(certGeo.top + certGeo.span * (5 / 9)),
  )
  await animated
    .locator('.credentials-pin')
    .screenshot({ path: path.join(output, 'credentials-pinned.png') })
  await animCreds.getByRole('button', { name: 'View all 10 grid', exact: true }).click()
  await expect(animCreds.locator('.cert-sequence-item')).toHaveCount(10)
  await animCreds
    .getByRole('button', { name: 'Return to pinned deck', exact: true })
    .click()
  await expect(animCreds).toHaveClass(/is-pinned-certs/)
  await audit(animated, 'Pinned scroll credentials')

  // Verify Focus mode toggle in header calmly unpins all sticky scroll traps & restores cleanly
  const focusBtn = animated.getByRole('button', { name: 'Focus mode', exact: true })
  await expect(focusBtn).toHaveAttribute('aria-pressed', 'false')
  await focusBtn.click()
  await expect(animated.locator('html')).toHaveAttribute('data-focus-mode', 'true')
  await expect(focusBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(animProjects).not.toHaveClass(/is-pinned-gallery/)
  await expect(animated.locator('#stack-story')).toHaveAttribute('data-calm', 'true')
  await expect(animated.locator('#experiments')).toHaveAttribute('data-calm', 'true')
  await expect(animCreds.locator('.cert-sequence-item')).toHaveCount(10)
  await expect(
    animated.locator('#projects').getByRole('link', { name: /case study/i }).first(),
  ).toBeVisible()
  await audit(animated, 'Focus mode accessibility')
  await focusBtn.click()
  await expect(animated.locator('html')).toHaveAttribute('data-focus-mode', 'false')
  await expect(animProjects).toHaveClass(/is-pinned-gallery/)
  await expect(animCreds).toHaveClass(/is-pinned-certs/)

  checks.push(
    'Pointer portrait depth, section transitions, reduced-motion mode, pinned scroll credentials, browser history and previous lab link',
  )
  await verifyHero({ page, phone, animated, url, output, checks })
  await verifySeoAndProduction({ browser, url, audit, checks })
  await verifyV4StageA({ page, phone, url, output, audit, checks })
  await Promise.all([desktop.close(), mobile.close(), motion.close()])
  const fallback = await browser.newContext({
    reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 },
  })
  await fallback.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' || type === 'webgl'
        ? null
        : get.call(this, type, ...args)
    }
  })
  const two = await visit(fallback)
  await expect(two.locator('.portrait-art')).toHaveAttribute(
    'data-renderer',
    'canvas',
  )
  await two.locator('#stack-story').scrollIntoViewIfNeeded()
  await expect(two.locator('#stack-story .stack-canvas-host')).toHaveAttribute(
    'data-renderer',
    'canvas',
  )
  await expect(two.locator('.stack-canvas-host')).toHaveAttribute('data-status', 'fallback')
  await two.locator('#experiments').scrollIntoViewIfNeeded()
  await expect(two.getByRole('tabpanel').locator('.lab-3d-viewport')).toHaveAttribute(
    'data-renderer',
    'canvas',
  )
  const beforeRelief = await two.locator('.portrait-art').screenshot()
  await two.getByRole('button', { name: '3D relief' }).click()
  await two.getByRole('slider', { name: 'Turn portrait' }).press('Home')
  assert.equal(
    (await two.locator('.portrait-art').screenshot()).equals(beforeRelief),
    false,
  )
  await fallback.close()
  checks.push('Canvas fallback without WebGL and journey certificate')

  // Keep the diagram usable while the WebGL chunk is pending, then reject
  // a first frame that reports draw calls but contains no visible hardware.
  const delayed = await browser.newPage({ reducedMotion: 'reduce' })
  let releaseChunk
  const gate = new Promise(resolve => { releaseChunk = resolve })
  await delayed.route('**/assets/coreSceneWebGL-*.js', async route => {
    await gate
    await route.continue()
  })
  await delayed.addInitScript(() => {
    const read = WebGL2RenderingContext.prototype.readPixels
    WebGL2RenderingContext.prototype.readPixels = function (...args) {
      if (this.canvas.closest?.('.stack-canvas-host') && args[2] === 1) {
        this.canvas.parentElement.dataset.blankFrame = 'true'
        return
      }
      return read.apply(this, args)
    }
  })
  await delayed.goto(url + '/#stack-story', { waitUntil: 'domcontentloaded' })
  const delayedStage = delayed.locator('.stack-canvas-host')
  await delayedStage.scrollIntoViewIfNeeded()
  const diagramPainted = () => delayedStage.locator('.stack-canvas').evaluate(el => {
    const pixels = el.getContext('2d').getImageData(0, 0, el.width, el.height).data
    return pixels.some((value, i) => i % 4 === 3 && value > 128)
  })
  await expect(delayedStage).toHaveAttribute('data-status', 'loading')
  assert(await diagramPainted())
  await delayed.getByLabel('Orbit stack view').press('ArrowRight')
  releaseChunk()
  await expect(delayedStage).toHaveAttribute('data-blank-frame', 'true', { timeout: 30000 })
  await expect(delayedStage).toHaveAttribute('data-status', 'fallback')
  assert(await diagramPainted())
  await expect(delayed.getByLabel('Orbit stack view')).toHaveValue('1')
  await delayed.close()
  checks.push('Core remains interactive during delayed import and rejects an empty WebGL frame')

  // Exercise loss after the renderer has actually drawn, in its own context.
  const lossPage = await browser.newPage({ reducedMotion: 'reduce' })
  await lossPage.addInitScript(() => {
    const draw = WebGL2RenderingContext.prototype.drawElements
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      this.canvas.dataset.drewWebgl = 'true'
      return draw.apply(this, args)
    }
  })
  for (const [section, selector] of [
    ['stack-story', '.stack-canvas'],
    ['experiments', '.lab-3d-canvas'],
  ]) {
    await lossPage.goto(url + '/#' + section)
    const canvas = lossPage.locator(selector + ':visible').first()
    await canvas.scrollIntoViewIfNeeded()
    await expect(canvas).toHaveAttribute('data-drew-webgl', 'true', { timeout: 30000 })
    await canvas.evaluate(el => el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await expect.poll(() => canvas.evaluate(el => {
      const ctx = el.getContext('2d')
      if (!ctx) return false
      const pixels = ctx.getImageData(0, 0, el.width, el.height).data
      return pixels.some((value, i) => i % 4 === 3 && value > 0)
    })).toBe(true)
    checks.push(section + ' draws a 2D diagram after WebGL context loss')
  }
  await lossPage.close()
  const recoveryPage = await browser.newPage()
  const caseChunk = '**/assets/CaseStudyPage-*.js'
  await recoveryPage.route(caseChunk, route => route.abort())
  await recoveryPage.goto(url + '/projects/mortgage-ai')
  await expect(recoveryPage.getByRole('link', { name: 'Open résumé' })).toHaveAttribute('href', '/assets/Gaurav.pdf')
  await recoveryPage.unroute(caseChunk)
  await recoveryPage.getByRole('button', { name: 'Reload page' }).click()
  await expect(recoveryPage.getByRole('heading', { level: 1 })).toContainText(/Mortgage/i)
  await recoveryPage.close()
  checks.push('Failed case-study load offers a résumé and recovers on reload')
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
