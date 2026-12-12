import assert from 'node:assert/strict'
import path from 'node:path'
import { expect } from '@playwright/test'

export async function verifyContent({
  page,
  phone,
  url,
  output,
  audit,
  checks,
}) {
  await page
    .locator('#home .hero-resources')
    .getByRole('link', { name: 'Contact me' })
    .click()
  await expect(page.locator('#contact .contact-obsidian, #contact')).toBeVisible()
  await page.locator('#contact .contact-signature-card img').evaluate((img) => img.decode())
  await page.locator('#contact').screenshot({ path: path.join(output, 'contact.png') })
  await page.locator('.email-draft summary').click()
  await page.getByLabel('Subject', { exact: true }).fill('Interview & project')
  await page
    .getByLabel('Message', { exact: true })
    .fill('Let’s discuss CivicResolve.\nThanks!')
  const draft = new URL(
    await page
      .getByRole('link', { name: 'Open email draft' })
      .getAttribute('href'),
  )
  assert.equal(draft.pathname, 'gauravojhavaranasi@gmail.com')
  assert.equal(draft.searchParams.get('subject'), 'Interview & project')
  assert.equal(
    draft.searchParams.get('body'),
    'Let’s discuss CivicResolve.\nThanks!',
  )
  await audit(page, 'Obsidian contact & draft')
  await page.locator('.email-draft summary').click()

  await page
    .locator('#projects')
    .getByRole('button', { name: /CivicResolve AI/ })
    .last()
    .click()
  await page
    .getByRole('link', { name: /Read case study for CivicResolve AI/ })
    .click()
  await expect(page).toHaveURL(/\/projects\/civicresolve-ai$/)
  await page
    .getByRole('button', { name: 'Explore architecture' })
    .first()
    .click()
  await expect(page).toHaveURL(/#architecture$/)
  const arch = page.locator('#architecture')
  const switcher = arch.getByRole('group', { name: 'Architecture studies' })
  for (const [name, length] of [
    ['CivicResolve AI', 5],
    ['Mortgage AI', 5],
    ['ASL Gesture Studio', 4],
    ['Three-tier AWS', 7],
  ]) {
    await switcher.getByRole('button', { name, exact: true }).click()
    await expect(
      arch.getByRole('button', { name: 'Previous architecture step' }),
    ).toBeDisabled()
    for (let i = 0; i < length; i++) {
      await expect(
        arch.getByText('Step ' + (i + 1) + ' of ' + length, { exact: true }),
      ).toBeVisible()
      await expect(
        arch.getByRole('link', { name: 'Inspect source' }),
      ).toHaveAttribute('href', /\/blob\/[a-f0-9]{40}\//)
      if (i < length - 1)
        await arch
          .getByRole('button', { name: 'Next architecture step' })
          .click()
    }
    await expect(
      arch.getByRole('button', { name: 'Next architecture step' }),
    ).toBeDisabled()
    if (name === 'CivicResolve AI') {
      await arch
        .getByRole('button', { name: 'Stale version', exact: true })
        .click()
      await expect(arch.getByRole('status')).toHaveText(/HTTP 409/)
      await arch
        .getByRole('button', { name: 'Current version', exact: true })
        .click()
      await expect(arch.getByRole('status')).toContainText('Accepted')
    }
    if (name === 'ASL Gesture Studio') {
      const joints = arch.locator('.hand-study circle')
      await expect(joints).toHaveCount(21)
      const x = await joints.nth(8).getAttribute('cx')
      await arch.getByRole('slider', { name: 'Rotate hand' }).press('End')
      assert.notEqual(x, await joints.nth(8).getAttribute('cx'))
      await arch.getByRole('slider', { name: 'Rotate hand' }).fill('-18')
      await arch.getByRole('button', { name: 'Landmarks', exact: true }).click()
      await arch.screenshot({ path: path.join(output, 'asl-architecture.png') })
    }
    if (name === 'Mortgage AI' || name === 'Three-tier AWS') {
      await arch.locator('.arch-archive summary').click()
      const res = await page.request.get(
        new URL(
          await arch
            .getByRole('link', { name: 'Open original drawing' })
            .getAttribute('href'),
          url,
        ).href,
      )
      assert.equal(res.status(), 200)
      assert.match(await res.text(), /<svg xmlns=/)
    }
  }
  await arch.getByRole('button', { name: 'Public ALB', exact: true }).click()
  await expect(arch.locator('.arch-c4-spec')).toContainText(
    'Public Application Load Balancer',
  )
  await arch.getByRole('button', { name: 'Dynamic trace', exact: true }).click()
  await expect(arch.locator('.arch-edge-badge').first()).toBeVisible()
  await arch.getByRole('button', { name: 'Zoom in diagram', exact: true }).click()
  await arch.getByRole('button', { name: /Reset diagram zoom/ }).click()
  await arch.getByRole('button', { name: 'Fail EC2 · A', exact: true }).click()
  await expect(arch.locator('.drawing button[data-fault="true"]')).toHaveCount(1)
  await audit(page, 'Interactive architecture')
  await arch.screenshot({ path: path.join(output, 'architecture.png') })
  await arch.getByRole('button', { name: 'Healthy 2-AZ', exact: true }).click()
  await page.locator('.additional-work summary').click()
  await expect(page.locator('.additional-work article')).toHaveCount(4)
  await page.locator('.additional-work summary').click()
  await page.locator('#about').getByRole('link', { name: 'Milestones' }).click()
  await expect(page.locator('#achievements .milestone-card')).toHaveCount(5)
  await expect(page.locator('#achievements .milestone-source')).toHaveCount(5)
  await expect(page.locator('#achievements article').filter({ hasText: '8.47 CGPA' })
    .getByRole('link', { name: 'Read résumé' })).toHaveAttribute('href', '/assets/Gaurav.pdf')
  await expect(
    page.locator('#achievements .milestone-card--marquee'),
  ).toHaveCount(1)
  await expect(
    page.locator('#achievements .milestone-card--fieldnote'),
  ).toHaveCount(1)
  await audit(page, 'Milestones proof ledger')
  await page
    .locator('#achievements')
    .screenshot({ path: path.join(output, 'achievements.png') })

  await page
    .locator('#about')
    .getByRole('link', { name: 'Credentials' })
    .click()
  const creds = page.locator('#certifications'),
    openers = creds.getByRole('button', { name: /^Enlarge / })
  await expect(creds.locator('.cert-sequence-item')).toHaveCount(10)
  await expect(openers).toHaveCount(10)
  for (let i = 0; i < 10; i++) {
    const opener = openers.nth(i)
    await opener.click()
    const modal = page.getByRole('dialog', { name: /./ })
    await modal.locator('img').evaluate((x) => x.decode())
    const href = await modal
      .getByRole('link', { name: /Open document/ })
      .getAttribute('href')
    if (i === 0) {
      assert.equal(href, '/certs/nptel-privacy-security.pdf')
      await expect(modal.locator('img')).toHaveAttribute('src', '/certs/previews/nptel-privacy-security.webp')
    }
    const res = await page.request.get(new URL(href, url).href)
    assert.equal(res.status(), 200)
    const bytes = await res.body()
    if (href.endsWith('.pdf'))
      assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
    else assert.equal(bytes.readUInt32BE(0), 0x89504e47)
    if (!i) await audit(page, 'Certificate viewer')
    await page.keyboard.press('Escape')
    await expect(opener).toBeFocused()
  }
  await creds.screenshot({ path: path.join(output, 'credentials.png') })
  await phone
    .locator('#about')
    .scrollIntoViewIfNeeded()
  await audit(phone, 'Mobile journey contrast')
  await phone
    .locator('#about')
    .screenshot({ path: path.join(output, 'mobile-journey.png') })
  await phone
    .locator('#achievements')
    .screenshot({ path: path.join(output, 'mobile-achievements.png') })
  await phone
    .locator('#contact')
    .screenshot({ path: path.join(output, 'mobile-contact.png') })
  await phone
    .locator('.profile-jumps')
    .getByRole('link', { name: 'Credentials' })
    .tap()
  await expect(phone.locator('#certifications .cert-sequence-item')).toHaveCount(
    10,
  )
  const devopsCard = phone
    .getByRole('button', { name: /Enlarge DevOps to Cloud Engineer/ })
  await devopsCard.scrollIntoViewIfNeeded()
  await devopsCard.tap()
  await expect(phone.getByRole('dialog').getByRole('heading')).toHaveText(
    'DevOps to Cloud Engineer',
  )
  await phone
    .getByRole('dialog')
    .locator('img')
    .evaluate((img) => img.decode())
  await audit(phone, 'Mobile certificate viewer')
  await phone.screenshot({ path: path.join(output, 'mobile-certificate.png') })
  await phone.getByRole('button', { name: 'Close certificate' }).tap()
  await expect(devopsCard).toBeFocused()
  await phone.locator('#architecture .system-nav button').last().tap()
  await phone
    .locator('#architecture')
    .getByRole('button', { name: 'Bastion', exact: true })
    .tap()
  await expect(phone.locator('.system-reading h3')).toHaveText(
    'Configure the private web tier',
  )
  await phone
    .locator('#architecture')
    .screenshot({ path: path.join(output, 'mobile-architecture.png') })
  // Verify Computational Core 4-stratum selector, hardware modules, project scoping, trace controls, and word-by-word tagline reveal
  const stack = page.locator('#stack-story')
  await stack.scrollIntoViewIfNeeded()
  await expect(stack.getByRole('heading', { level: 2 })).toHaveText(
    'End to end, without handoffs.',
  )
  await expect(stack.locator('.stack-canvas-host')).toHaveAttribute(
    'data-renderer',
    'webgl',
    { timeout: 30000 },
  )
  await stack
    .getByRole('group', { name: 'Engineering stack layers' })
    .getByRole('button', { name: /The models/ })
    .click()
  await expect(stack.getByRole('heading', { level: 3 })).toHaveText(
    'The models.',
  )
  await stack
    .getByRole('group', { name: 'Project stack configurations' })
    .getByRole('button', { name: 'Three-tier AWS', exact: true })
    .click()
  await expect(stack.locator('.stack-na-note')).toContainText(
    'contains no machine learning layer',
  )
  await stack
    .getByRole('group', { name: 'Engineering stack layers' })
    .getByRole('button', { name: /The memory/ })
    .click()
  await stack
    .getByRole('group', { name: 'Project stack configurations' })
    .getByRole('button', { name: 'ASL Gesture Studio', exact: true })
    .click()
  await expect(stack.locator('.stack-na-note')).toContainText(
    'Ephemeral stream buffers only',
  )
  await expect(stack.locator('.stack-metrics')).toContainText('No Relational DB')
  await stack
    .getByRole('group', { name: 'Project stack configurations' })
    .getByRole('button', { name: 'CivicResolve AI', exact: true })
    .click()
  await expect(stack.getByRole('heading', { level: 3 })).toHaveText(
    'The memory.',
  )
  await expect(stack.locator('.stack-responsibility')).toContainText(
    'CivicResolve AI',
  )
  await expect(stack.locator('.stack-metrics')).toContainText('PostgreSQL Tx')
  await expect(stack.locator('.stack-metrics')).not.toContainText('10k Risk Trials')
  await expect(stack.locator('.stack-metrics')).not.toContainText('12,726 Val Splits')
  const moduleBtn = stack.locator('.stack-module-btn').nth(1)
  await moduleBtn.click()
  await expect(moduleBtn).toHaveAttribute('aria-pressed', 'true')
  await expect(stack.locator('.stack-module-detail')).toBeVisible()
  const visibleCopy = await page.evaluate(() => document.body.innerText)
  assert.doesNotMatch(
    visibleCopy,
    /Zero synthetic media|awaiting event photo|pending owner capture|463×317/,
  )
  await stack
    .getByRole('group', { name: 'Engineering stack layers' })
    .getByRole('button', { name: /The bedrock/ })
    .click()
  await expect(stack.getByRole('heading', { level: 3 })).toHaveText(
    'The bedrock.',
  )
  await stack.getByRole('slider', { name: 'Explode stack layers' }).fill('100')
  await stack.getByRole('slider', { name: 'Explode stack layers' }).fill('86')
  await stack.getByRole('slider', { name: 'Orbit stack view' }).fill('18')
  await stack.getByRole('button', { name: 'Trace request', exact: true }).click()
  await expect(stack.locator('.stack-trace-readout')).toBeVisible()
  await stack.getByRole('button', { name: 'Pause', exact: true }).click()
  await expect(stack.getByRole('button', { name: 'Resume', exact: true })).toBeVisible()
  await stack.getByRole('button', { name: 'Replay', exact: true }).click()
  await expect(stack.locator('.stack-trace-readout')).toContainText('Step 1/4')
  await stack.getByRole('button', { name: 'Stop', exact: true }).click()
  await stack.getByRole('button', { name: 'Trace request', exact: true }).click()
  await expect(stack.locator('.stack-trace-readout')).toBeVisible()
  await audit(page, 'Explorable 3D computing stack')
  await stack.screenshot({ path: path.join(output, 'stack-story.png') })
  await stack.getByRole('button', { name: 'Reset view', exact: true }).click()
  await expect(stack.locator('.stack-module-btn')).toHaveCount(2)
  const phoneStackOverflow = await phone.locator('#stack-story').evaluate((el) => {
    el.scrollIntoView({ behavior: 'instant', block: 'center' })
    return document.documentElement.scrollWidth - window.innerWidth
  })
  assert.ok(phoneStackOverflow <= 1, 'Mobile stack overflows horizontally')
  await expect(phone.locator('#stack-story .stack-canvas')).toBeVisible()
  await expect(page.locator('.tagline-word')).toHaveCount(13)

  // Verify 3D knowledge universe orbit yaw, search/domain filter & paired skill trace
  const skillsSec = page.locator('#skills')
  await skillsSec
    .getByRole('group', { name: 'Filter skills by engineering domain' })
    .getByRole('button', { name: 'Backend & databases', exact: true })
    .click()
  await skillsSec
    .getByLabel('Search verified skills')
    .fill('FastAPI')
  await expect(skillsSec.locator('.skill-map button')).toHaveCount(1)
  await skillsSec.getByLabel('Search verified skills').fill('')
  await skillsSec
    .getByRole('group', { name: 'Filter skills by engineering domain' })
    .getByRole('button', { name: 'All', exact: true })
    .click()

  const orbitYaw = page.getByRole('slider', { name: 'Orbit yaw' })
  await orbitYaw.fill('120')
  await expect(orbitYaw).toHaveValue('120')
  await expect(skillsSec.locator('.orbit-knowledge-drawer')).toBeVisible()
  await skillsSec.screenshot({ path: path.join(output, 'skills.png') })
  await page.getByRole('button', { name: /^Filter projects \(/ }).click()
  await expect(page).toHaveURL(/#projects$/)
  await page.getByRole('button', { name: 'Clear filter' }).click()

  checks.push(
    'All four workflows and originals, real 21-point rotation, reviewer-version handling, four additional projects, ten genuine credential documents, mobile viewer, email draft encoding, 4-layer stack story, tagline reveal, and 3D skills orbit',
  )
}
