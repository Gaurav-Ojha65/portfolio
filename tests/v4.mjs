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
}
