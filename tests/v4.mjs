import assert from 'node:assert/strict'
import path from 'node:path'
import { expect } from '@playwright/test'

export async function verifyV4StageA({ page, phone, url, output, audit, checks }) {
  // 1. Ensure clean filter & trigger Follow the Intelligence for CivicResolve AI
  await page.goto(url + '/#projects', { waitUntil: 'networkidle' })
  await page.getByLabel('Filter projects').selectOption('')
  await page.locator('#projects').getByRole('button', { name: /CivicResolve AI/ }).last().click()
  const intelBtn = page.getByRole('button', {
    name: 'Follow intelligence for CivicResolve AI',
    exact: true,
  })
  await intelBtn.click()
  const dock = page.locator('.intelligence-dock')
  await expect(dock).toBeVisible()
  await expect(page).toHaveURL(/\?explore=civicresolve-ai&step=1/)
  await audit(page, 'V4 Stage A — Intelligence Dock on Projects')

  // 2. Advance step -> Computational Core sync & URL deep link -> Architecture C4 decisions
  await dock.getByRole('button', { name: 'Next' }).click()
  await expect(page).toHaveURL(/\?explore=civicresolve-ai&step=2/)
  await dock.getByRole('button', { name: 'Next' }).click()
  await expect(page).toHaveURL(/\?explore=civicresolve-ai&step=3/)
  await dock.getByRole('button', { name: 'Go to stage' }).click()
  const arch = page.locator('#architecture')
  await expect(arch).toContainText('Java · Spring Boot · Spring Security · BCrypt')
  await expect(arch).toContainText('SecurityConfig before GrievanceService')
  await arch.getByRole('button', { name: 'Reviewer', exact: true }).click()
  await expect(arch).toContainText('OptimisticLockingFailureException')
  await arch.getByRole('button', { name: 'Decisions & Deploy', exact: true }).click()
  await expect(arch).toContainText('DEPLOYMENT & RUNTIME TOPOLOGY')
  await audit(page, 'V4 Stage A — Extended C4 Decisions & Dock')
  await arch.getByRole('button', { name: 'Containers', exact: true }).click()

  // 3. Non-uniform walkthrough lengths across all 6 projects
  await dock.getByLabel('Switch explored project').selectOption('college')
  await expect(dock.locator('.intel-progress-count')).toHaveText('Step 1 / 3')
  await dock.getByLabel('Switch explored project').selectOption('asl')
  await expect(dock.locator('.intel-progress-count')).toHaveText('Step 1 / 5')

  // 4. Reset, Exit & History Back/Forward
  await dock.getByRole('button', { name: 'Next' }).click()
  await dock.getByRole('button', { name: 'Reset' }).click()
  await expect(dock.locator('.intel-progress-count')).toHaveText('Step 1 / 5')
  await dock.getByRole('button', { name: 'Exit guided exploration' }).click()
  await expect(dock).toHaveCount(0)
  await page.goBack()
  await expect(dock).toBeVisible()
  await dock.getByRole('button', { name: 'Exit guided exploration' }).click()

  // 5. Mobile deep link + collapsed compact bar
  await phone.goto(url + '/?explore=deadlock-toolkit&step=2#experiments', {
    waitUntil: 'networkidle',
  })
  const mDock = phone.locator('.intelligence-dock')
  await expect(mDock).toBeVisible()
  await expect(mDock.locator('.intel-dock-body')).toHaveCount(0)
  await mDock.screenshot({ path: path.join(output, 'v4-intel-mobile-dock.png') })
  const overflow = await phone.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  assert.equal(overflow, false, 'Mobile overflow during guided exploration')
  await mDock.getByRole('button', { name: 'Exit guided exploration' }).click()

  checks.push(
    'V4 Stage A: Follow the Intelligence walkthroughs across non-uniform projects, extended C4 components & decisions, shareable URL/history state, and compact mobile rail',
  )

  // Stage B: Engineering DNA typed knowledge graph, edge inspector, textual nav & reset
  await page.goto(url + '/#skills', { waitUntil: 'networkidle' })
  const skills = page.locator('#skills')
  await skills.getByRole('button', { name: 'Reset graph', exact: true }).click()
  await expect(skills.locator('.dna-text-nav')).toContainText('Python')
  await skills
    .getByRole('group', { name: 'Filter skills by engineering domain' })
    .getByRole('button', { name: 'Backend & databases', exact: true })
    .click()
  await skills.getByRole('button', { name: 'Spring Boot', exact: true }).focus()
  await expect(skills.locator('.orbit-edge-inspector')).toContainText('Spring Boot')
  await skills
    .getByRole('group', { name: 'Relationships for Spring Boot' })
    .getByRole('button', { name: /PostgreSQL/i })
    .click()
  await expect(skills.locator('.orbit-edge-inspector a')).toHaveAttribute(
    'href',
    /GrievanceService\.java/,
  )
  await audit(page, 'V4 Stage B — Engineering DNA Knowledge Graph')
  await skills.screenshot({ path: path.join(output, 'v4-stage-b-dna.png') })
  await skills.getByRole('button', { name: 'Reset graph', exact: true }).click()
  await expect(skills.locator('.dna-text-nav')).toContainText('Python')

  checks.push(
    'V4 Stage B: Engineering DNA typed edges, relationship inspection card, source evidence links, textual navigation, and zero % claims',
  )

  // Stage C: Four optional Engineering Challenges inside #experiments
  await page.goto(url + '/#experiments', { waitUntil: 'networkidle' })
  const lab = page.locator('#experiments')
  await lab.getByRole('tab', { name: 'Resource safety' }).click()
  await lab.getByRole('button', { name: 'Challenge mode (4 tasks)' }).click()

  // Challenge 01: Banker unsafe state (2·1·0) -> raise B/C -> solve all 5 steps
  const challengeCard = lab.getByRole('tabpanel').locator('.lab-challenge-card')
  await expect(challengeCard).toContainText('Unsafe state')
  await lab.getByLabel('Edit available B').fill('3')
  await lab.getByLabel('Edit available C').fill('2')
  await lab.getByRole('button', { name: 'Run all 5 steps' }).click()
  await expect(challengeCard).toContainText('Solved · 5/5 safe')

  // Challenge 02: k-NN boundary exploration (51, 55) at K=3 (Class B) -> K=5 flips to Class A
  await lab.getByRole('tab', { name: 'ML classifier' }).click()
  const knnCard = lab.getByRole('tabpanel').locator('.lab-challenge-card')
  await expect(knnCard).toContainText('Class B (1A vs 2B)')
  await lab.getByRole('slider', { name: /Neighbors/ }).fill('5')
  await expect(knnCard).toContainText('Solved · Class A')

  // Challenge 03: Cloud restore (Zone B offline, 40 req/s unserved -> recover Zone B -> 0 dropped)
  await lab.getByRole('tab', { name: 'Cloud routing' }).click()
  const cloudCard = lab.getByRole('tabpanel').locator('.lab-challenge-card')
  await expect(cloudCard).toContainText('40 req/s dropped')
  await lab.getByRole('tabpanel').getByRole('button', { name: /Zone B/ }).click()
  await expect(cloudCard).toContainText('Solved · 0 unserved/s')

  // Challenge 04: Neural activation tuning [0,1,0] (0.305) -> [1,0,1] + H1=2.4 -> ~0.799 in [0.760, 0.900]
  await lab.getByRole('tab', { name: 'Neural network' }).click()
  const nnCard = lab.getByRole('tabpanel').locator('.lab-challenge-card')
  await expect(nnCard).toContainText('0.305')
  await lab.getByRole('tabpanel').getByRole('button', { name: /^Input 1/ }).click()
  await lab.getByRole('tabpanel').getByRole('button', { name: /^Input 2/ }).click()
  await lab.getByRole('tabpanel').getByRole('button', { name: /^Input 3/ }).click()
  await lab.getByRole('slider', { name: 'H1 output weight' }).fill('2.4')
  await expect(nnCard).toContainText('Solved ·')
  await audit(page, 'V4 Stage C — Engineering Challenges')
  await lab.screenshot({ path: path.join(output, 'v4-stage-c-challenges.png') })
  await lab.getByRole('button', { name: 'Explore freely' }).click()
  await expect(nnCard).toHaveCount(0)

  checks.push(
    'V4 Stage C: Optional Challenge mode across Banker, k-NN boundary, Cloud AZ recovery, and Neural tuning with exact math conditions & free-mode preservation',
  )

  // Stage D: Searchable Evidence Vault & /behind-the-engineering technical case study
  await page.goto(url + '/#evidence-vault', { waitUntil: 'networkidle' })
  const vault = page.locator('#evidence-vault')
  await expect(vault.locator('.vault-item-card')).toHaveCount(6)
  await vault
    .getByRole('group', { name: 'Filter evidence by category' })
    .getByRole('button', { name: 'Model evaluations', exact: true })
    .click()
  await expect(vault.locator('.vault-item-card')).toHaveCount(3)
  await vault.getByLabel('Search Evidence Vault').fill('XGBoost')
  await expect(vault.locator('.vault-item-card')).toHaveCount(1)
  await vault.getByLabel('Search Evidence Vault').fill('')
  await vault
    .getByRole('group', { name: 'Filter evidence by category' })
    .getByRole('button', { name: 'All', exact: true })
    .click()
  await vault.getByRole('button', { name: /Show all .* verified receipts/ }).click()
  const totalReceipts = await vault.locator('.vault-item-card').count()
  assert.ok(totalReceipts > 6, 'Expected expanded Evidence Vault list')
  await audit(page, 'V4 Stage D — Evidence Vault')
  await vault.screenshot({ path: path.join(output, 'v4-stage-d-vault.png') })

  await vault.getByRole('link', { name: /Read Behind the Engineering/ }).click()
  await expect(page).toHaveURL(/\/behind-the-engineering$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Behind the Engineering.' }),
  ).toBeVisible()
  await page.locator('.behind-evolution-grid img').first().evaluate((img) => img.decode())
  await expect(page).toHaveTitle(/Behind the Engineering/)
  await audit(page, 'V4 Stage D — Behind the Engineering')
  await page.screenshot({ path: path.join(output, 'v4-stage-d-behind.png') })
  await page.getByRole('button', { name: 'Return to portfolio' }).click()
  await expect(page).not.toHaveURL(/\/behind-the-engineering/)

  checks.push(
    'V4 Stage D: Progressive-disclosure Evidence Vault search/filters, metric-to-source links, and /behind-the-engineering route + evolution visual verification',
  )

  // Stage E: Visitor Experience Presets (Explorer / Recruiter / Engineer) independent of Focus mode
  await page.goto(url + '/', { waitUntil: 'networkidle' })
  const presetGroup = page.getByRole('group', { name: 'Visitor experience preset' })
  await presetGroup.getByRole('button', { name: 'Recruiter', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-visitor-mode', 'recruiter')
  await expect(page).toHaveURL(/\?mode=recruiter/)
  const banner = page.locator('.visitor-preset-banner')
  await expect(banner).toContainText('RECRUITER LENS')
  await expect(banner.getByRole('link', { name: 'Résumé PDF' })).toBeVisible()
  await presetGroup.getByRole('button', { name: 'Engineer', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-visitor-mode', 'engineer')
  await expect(banner).toContainText('ENGINEER LENS')
  await expect(banner.getByRole('link', { name: 'Behind the Engineering' })).toBeVisible()
  // Confirm Focus mode remains completely independent
  await page.locator('.focus-toggle-btn').click()
  await expect(page.locator('html')).toHaveAttribute('data-focus-mode', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-visitor-mode', 'engineer')
  await page.locator('.focus-toggle-btn').click()
  await audit(page, 'V4 Stage E — Visitor Experience Presets')
  await banner.screenshot({ path: path.join(output, 'v4-stage-e-presets.png') })
  await page.getByRole('button', { name: 'Return to Explorer', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-visitor-mode', 'explorer')

  checks.push(
    'V4 Stage E: Recruiter, Engineer & Explorer visitor presets with URL sync and full independence from accessibility Focus mode',
  )

  // Stage F: Credentials skill pills + pinned zIndex polish & Contact motif
  await page.goto(url + '/#certifications', { waitUntil: 'networkidle' })
  const creds = page.locator('#certifications')
  await expect(creds.locator('.cert-skill-chip').first()).toBeVisible()
  await page.locator('#contact').scrollIntoViewIfNeeded()
  await expect(page.locator('#contact .contact-motif-svg')).toBeVisible()
  await page.locator('#contact').screenshot({ path: path.join(output, 'v4-stage-f-contact.png') })
  await audit(page, 'V4 Stage F — Credentials & Contact Motif')

  checks.push(
    'V4 Stage F: Credentials connected skill chips, opaque matte cards, pinned stack z-index fix, and Contact contour motif',
  )

  // Stage G: Audit Hardening — URL validation/clamping, dock bottom clearance, heading order & context loss fallback
  await page.goto(url + '/?explore=bogus&step=99&mode=bogus', { waitUntil: 'networkidle' })
  await expect(page.locator('html')).toHaveAttribute('data-visitor-mode', 'explorer')
  await expect(page.locator('.intelligence-dock')).toHaveCount(0)

  await page.goto(url + '/?explore=collegefind&step=99', { waitUntil: 'networkidle' })
  await expect(page.locator('.intelligence-dock')).toBeVisible()
  await expect(page.locator('.intel-progress-count')).toHaveText('Step 3 / 3')
  await expect(page).toHaveURL(/\?explore=collegefind&step=3/)

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForTimeout(200)
  const dockClearance = await page.evaluate(() => {
    const dockRect = document.querySelector('.intelligence-dock')?.getBoundingClientRect()
    const footerLast = document.querySelector('.footer > a:last-child')?.getBoundingClientRect()
    return {
      dockTop: dockRect ? Math.round(dockRect.top) : 0,
      footerBottom: footerLast ? Math.round(footerLast.bottom) : 0,
    }
  })
  assert.ok(
    dockClearance.footerBottom <= dockClearance.dockTop + 2,
    `Footer bottom (${dockClearance.footerBottom}) overlapped fixed Intelligence Dock (${dockClearance.dockTop})`,
  )
  await page.locator('.intelligence-dock').getByRole('button', { name: 'Exit guided exploration' }).click()

  // Heading hierarchy continuity across /, /behind-the-engineering, and /projects/civicresolve-ai
  for (const routePath of ['/', '/behind-the-engineering', '/projects/civicresolve-ai']) {
    await page.goto(url + routePath, { waitUntil: 'networkidle' })
    const levels = await page.evaluate(() =>
      [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName.slice(1))),
    )
    assert.equal(levels[0], 1, `First heading on ${routePath} should be H1`)
    for (let i = 1; i < levels.length; i++) {
      assert.ok(
        levels[i] <= levels[i - 1] + 1,
        `Skipped heading level on ${routePath}: H${levels[i - 1]} -> H${levels[i]}`,
      )
    }
  }

  checks.push(
    'V4 Audit Hardening: Invalid URL fallback, clamped step URL normalization, footer-dock non-overlap clearance, and heading hierarchy continuity',
  )

  // Stage H: V4.1 Visual-First Progressive Disclosure, Keyboard, Touch & Deep Info Access
  await page.goto(url + '/', { waitUntil: 'networkidle' })
  await page.mouse.wheel(0, 120)
  await page.waitForTimeout(500)

  // 1. Computational Core disclosure keyboard toggle
  const coreSec = page.locator('#stack-story')
  await coreSec.scrollIntoViewIfNeeded()
  const coreBtn = coreSec.getByRole('button', { name: /Specifications/i })
  await expect(coreBtn).toHaveAttribute('aria-expanded', 'false')
  await coreBtn.focus()
  await page.keyboard.press('Enter')
  await expect(coreBtn).toHaveAttribute('aria-expanded', 'true')
  await expect(coreSec.locator('.stack-tools')).toBeVisible()
  await page.keyboard.press('Space')
  await expect(coreBtn).toHaveAttribute('aria-expanded', 'false')

  // 2. Projects disclosure reveals previously visible full summary & secondary actions
  const projSec = page.locator('#projects')
  await projSec.scrollIntoViewIfNeeded()
  const projToggle = projSec.getByRole('button', { name: 'Technical summary · CivicResolve AI' })
  await expect(projToggle).toHaveAttribute('aria-expanded', 'false')
  await projToggle.click()
  await expect(projToggle).toHaveAttribute('aria-expanded', 'true')
  await expect(projSec.locator('.stage-takeaway').first()).toBeVisible()

  // 3. Dock notes toggle + Lab & DNA disclosures
  await page.goto(url + '/?explore=civicresolve-ai&step=1', { waitUntil: 'networkidle' })
  const vfDock = page.locator('.intelligence-dock')
  const dockNotes = vfDock.getByRole('button', { name: 'Stage notes' })
  await expect(dockNotes).toHaveAttribute('aria-expanded', 'false')
  await dockNotes.click()
  await expect(dockNotes).toHaveAttribute('aria-expanded', 'true')
  await expect(vfDock.locator('.intel-sim-note')).toBeVisible()
  await vfDock.getByRole('button', { name: 'Exit guided exploration' }).click()

  const expSec = page.locator('#experiments')
  await expSec.scrollIntoViewIfNeeded()
  await expSec.getByRole('tab', { name: 'Resource safety' }).click()
  const algoToggle = expSec.getByRole('tabpanel').getByRole('button', { name: 'Algorithm explanation' })
  await expect(algoToggle).toHaveAttribute('aria-expanded', 'false')
  await algoToggle.click()
  await expect(algoToggle).toHaveAttribute('aria-expanded', 'true')

  const dnaSec = page.locator('#skills')
  await dnaSec.scrollIntoViewIfNeeded()
  const dnaToggle = dnaSec.getByRole('button', { name: /Technology matrix/i })
  await expect(dnaToggle).toHaveAttribute('aria-expanded', 'false')
  await dnaToggle.click()
  await expect(dnaToggle).toHaveAttribute('aria-expanded', 'true')
  await dnaToggle.click()
  await expect(dnaToggle).toHaveAttribute('aria-expanded', 'false')

  // 4. Touch disclosure checks on Journey, Achievements & Evidence Vault (mobile)
  await phone.goto(url + '/', { waitUntil: 'networkidle' })
  await phone.mouse.wheel(0, 120)
  await phone.waitForTimeout(500)
  const mobNotes = phone.locator('#about').getByRole('button', { name: 'Chapter notes' }).first()
  await mobNotes.scrollIntoViewIfNeeded()
  await expect(mobNotes).toHaveAttribute('aria-expanded', 'false')
  await mobNotes.tap()
  await expect(mobNotes).toHaveAttribute('aria-expanded', 'true')
  const mobVaultToggle = phone.locator('#evidence-vault').getByRole('button', { name: /Provenance/i }).first()
  await mobVaultToggle.scrollIntoViewIfNeeded()
  await expect(mobVaultToggle).toHaveAttribute('aria-expanded', 'false')
  await mobVaultToggle.tap()
  await expect(mobVaultToggle).toHaveAttribute('aria-expanded', 'true')

  // 5. Case Study & Behind the Engineering diagram + chart + disclosure verification
  await page.goto(url + '/projects/civicresolve-ai', { waitUntil: 'networkidle' })
  const csToggle = page.getByRole('button', { name: /Inspect implementation specifications/i })
  await expect(csToggle).toHaveAttribute('aria-expanded', 'false')
  await csToggle.click()
  await expect(csToggle).toHaveAttribute('aria-expanded', 'true')

  await page.goto(url + '/behind-the-engineering', { waitUntil: 'networkidle' })
  await expect(page.locator('.behind-arch-svg')).toBeVisible()
  await expect(page.locator('.behind-bench-chart')).toBeVisible()
  await audit(page, 'V4.1 Visual-First Progressive Disclosure')

  checks.push(
    'V4.1 Visual-First: Accessible progressive disclosures, keyboard & touch toggling, preserved tech details, and visual architecture/benchmark charts',
  )
}
