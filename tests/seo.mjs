import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { expect } from '@playwright/test'

const execFileAsync = promisify(execFile)

const PRODUCTION_ORIGIN = 'https://gaurav-ojha-portfolio.netlify.app'
const PREVIEW_ORIGIN =
  'https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site'

const SLUGS = [
  'civicresolve-ai',
  'mortgage-ai',
  'asl-gesture-studio',
  'three-tier-aws',
  'collegefind',
  'deadlock-toolkit',
]

function extractAttr(html, regex) {
  const match = html.match(regex)
  return match ? match[1] : null
}

function pngDimensions(buf) {
  assert.equal(buf.readUInt32BE(0), 0x89504e47, 'Expected PNG magic header')
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  }
}

export async function verifySeoAndProduction({ browser, url, audit, checks }) {
  // 1. Static HTML, Sitemap, Robots, Redirects & OG PNG verification against live preview server & dist/
  const rootRes = await fetch(url + '/')
  assert.equal(rootRes.status, 200)
  const rootHtml = await rootRes.text()

  assert.match(
    rootHtml,
    /<title>Gaurav Ojha — AI\/ML &amp; Software Engineering<\/title>/,
  )
  assert.equal(
    extractAttr(rootHtml, /<meta\s+name="robots"\s+content="([^"]*)"/),
    'index, follow',
  )
  assert.equal(
    extractAttr(rootHtml, /<link\s+rel="canonical"\s+href="([^"]*)"/),
    `${PRODUCTION_ORIGIN}/`,
  )
  assert.equal(
    extractAttr(rootHtml, /<meta\s+property="og:image"\s+content="([^"]*)"/),
    `${PRODUCTION_ORIGIN}/og-image.png`,
  )
  assert.equal(
    extractAttr(rootHtml, /<meta\s+name="twitter:card"\s+content="([^"]*)"/),
    'summary_large_image',
  )

  const homeLdRaw = extractAttr(
    rootHtml,
    /<script\s+id="structured-data"\s+type="application\/ld\+json">([\s\S]*?)<\/script>/,
  )
  assert.ok(homeLdRaw, 'Missing homepage JSON-LD script')
  const homeLd = JSON.parse(homeLdRaw)
  const homeTypes = homeLd['@graph'].map((n) => n['@type'])
  assert.ok(homeTypes.includes('Person'))
  assert.ok(homeTypes.includes('WebSite'))
  assert.ok(homeTypes.includes('ProfilePage'))
  assert.ok(homeTypes.includes('ItemList'))

  // Verify 7 1200x630 Open Graph PNGs over HTTP
  const ogTargets = ['/og-image.png', ...SLUGS.map((s) => `/og/${s}.png`)]
  for (const ogPath of ogTargets) {
    const r = await fetch(url + ogPath)
    assert.equal(r.status, 200, `Expected 200 for ${ogPath}`)
    const buf = Buffer.from(await r.arrayBuffer())
    const dims = pngDimensions(buf)
    assert.deepEqual(dims, { width: 1200, height: 630 }, ogPath)
  }

  // Verify all 6 static /projects/<slug>/index.html pages on HTTP + JSON-LD + unique meta
  const seenTitles = new Set()
  const seenDescs = new Set()
  for (const slug of SLUGS) {
    const r = await fetch(`${url}/projects/${slug}`)
    assert.equal(r.status, 200, `Expected 200 for /projects/${slug}`)
    const html = await r.text()
    const title = extractAttr(html, /<title>([\s\S]*?)<\/title>/)
    const desc = extractAttr(
      html,
      /<meta\s+name="description"\s+content="([^"]*)"/,
    )
    const canonical = extractAttr(
      html,
      /<link\s+rel="canonical"\s+href="([^"]*)"/,
    )
    const ogType = extractAttr(
      html,
      /<meta\s+property="og:type"\s+content="([^"]*)"/,
    )
    const ogImg = extractAttr(
      html,
      /<meta\s+property="og:image"\s+content="([^"]*)"/,
    )
    assert.ok(title && !seenTitles.has(title), `Unique title failed for ${slug}`)
    assert.ok(desc && !seenDescs.has(desc), `Unique desc failed for ${slug}`)
    seenTitles.add(title)
    seenDescs.add(desc)
    assert.equal(canonical, `${PRODUCTION_ORIGIN}/projects/${slug}`)
    assert.equal(ogType, 'article')
    assert.equal(ogImg, `${PRODUCTION_ORIGIN}/og/${slug}.png`)

    const ldRaw = extractAttr(
      html,
      /<script\s+id="structured-data"\s+type="application\/ld\+json">([\s\S]*?)<\/script>/,
    )
    assert.ok(ldRaw, `Missing project JSON-LD for ${slug}`)
    const ld = JSON.parse(ldRaw)
    assert.equal(ld['@graph'].length, 2)
    assert.deepEqual(ld['@graph'][0]['@type'], [
      'SoftwareSourceCode',
      'CreativeWork',
    ])
    assert.equal(ld['@graph'][1]['@type'], 'BreadcrumbList')
  }

  // Verify HTTP 404 for unknown case study route cleanly
  const missingRes = await fetch(`${url}/projects/does-not-exist`)
  assert.equal(missingRes.status, 404)
  assert.match(await missingRes.text(), /Page not found\./)
  assert.equal((await fetch(url + '/unknown-portfolio-page')).status, 404)

  // Verify robots.txt, sitemap.xml, _redirects & public/dist privacy hygiene
  const robotsTxt = await (await fetch(`${url}/robots.txt`)).text()
  assert.match(robotsTxt, /Allow: \//)
  assert.match(robotsTxt, /Disallow: \/404\.html/)
  assert.ok(
    robotsTxt.includes(`Sitemap: ${PRODUCTION_ORIGIN}/sitemap.xml`),
    'robots.txt sitemap mismatch',
  )

  const sitemapXml = await (await fetch(`${url}/sitemap.xml`)).text()
  const locMatches = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (m) => m[1],
  )
  assert.equal(locMatches.length, 8)
  assert.ok(locMatches.includes(`${PRODUCTION_ORIGIN}/`))
  assert.ok(locMatches.includes(`${PRODUCTION_ORIGIN}/behind-the-engineering`))
  for (const slug of SLUGS) {
    assert.ok(locMatches.includes(`${PRODUCTION_ORIGIN}/projects/${slug}`))
  }

  const beRes = await fetch(`${url}/behind-the-engineering`)
  assert.equal(beRes.status, 200)
  const beHtml = await beRes.text()
  assert.match(beHtml, /Behind the Engineering/)

  const redirects = await readFile('dist/_redirects', 'utf8')
  assert.ok(redirects.includes('/behind-the-engineering/index.html'))
  for (const slug of SLUGS) {
    assert.ok(redirects.includes(`/projects/${slug}/index.html`))
  }
  assert.match(redirects, /\/\*\s+\/404\.html\s+404/)

  // Verify no .docx leaked into dist and resume is valid PDF
  const pdfBuf = await readFile('dist/assets/Gaurav.pdf')
  assert.equal(pdfBuf.subarray(0, 5).toString(), '%PDF-')
  await assert.rejects(stat('dist/assets/Gaurav_Ojha_Resume.docx'))

  // 2. Verify preview environment build suppresses search engine indexing cleanly
  const previewOutDir = await mkdtemp(path.join(os.tmpdir(), 'portfolio-prev-'))
  try {
    const viteBin = path.resolve('node_modules/vite/bin/vite.js')
    await execFileAsync(
      process.execPath,
      [viteBin, 'build', '--outDir', previewOutDir, '--emptyOutDir'],
      {
        env: { ...process.env, SITE_ENV: 'preview' },
      },
    )
    const prevRobots = await readFile(
      path.join(previewOutDir, 'robots.txt'),
      'utf8',
    )
    const prevHeaders = await readFile(
      path.join(previewOutDir, '_headers'),
      'utf8',
    )
    const prevHtml = await readFile(
      path.join(previewOutDir, 'index.html'),
      'utf8',
    )
    const prevCaseHtml = await readFile(
      path.join(previewOutDir, 'projects/civicresolve-ai/index.html'),
      'utf8',
    )
    assert.match(prevRobots, /User-agent: \*\r?\nAllow: \//)
    assert.match(prevRobots, /Disallow: \/404\.html/)
    assert.doesNotMatch(prevRobots, /Sitemap:/)
    assert.match(prevHeaders, /X-Robots-Tag:\s*noindex,\s*nofollow/)
    assert.equal(
      extractAttr(prevHtml, /<meta\s+name="robots"\s+content="([^"]*)"/),
      'noindex, nofollow',
    )
    assert.equal(
      extractAttr(prevCaseHtml, /<link\s+rel="canonical"\s+href="([^"]*)"/),
      `${PREVIEW_ORIGIN}/projects/civicresolve-ai`,
    )
    const netlifyConf = await readFile('netlify.toml', 'utf8')
    assert.doesNotMatch(netlifyConf, /for\s*=\s*"\/assets\/\*"/)
    assert.match(netlifyConf, /for\s*=\s*"\/assets\/Gaurav\.pdf"/)
    const { resolveSiteConfig } = await import('../src/data/site.ts')
    const deployPrev = resolveSiteConfig({
      CONTEXT: 'deploy-preview',
      URL: 'https://gaurav-ojha-portfolio.netlify.app',
      DEPLOY_PRIME_URL: 'https://deploy-preview-99--gaurav-ojha-portfolio.netlify.app',
    })
    assert.equal(deployPrev.isPreview, true)
    assert.equal(deployPrev.robots, 'noindex, nofollow')
    assert.equal(
      deployPrev.origin,
      'https://deploy-preview-99--gaurav-ojha-portfolio.netlify.app',
    )
  } finally {
    await rm(previewOutDir, { recursive: true, force: true })
  }

  // 3. Browser SPA metadata sync, clipboard failure fallback, 404 fallback & 7-width responsiveness
  const seoCtx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  })
  await seoCtx.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: () => Promise.reject(new Error('Clipboard unavailable')),
      },
    })
  })
  const seoPage = await seoCtx.newPage()
  await seoPage.goto(`${url}/projects/civicresolve-ai`, {
    waitUntil: 'networkidle',
  })
  await expect(seoPage.locator('#case-title')).toHaveText('CivicResolve AI')
  await expect(seoPage.locator('.case-toc-rail')).toBeVisible()
  await expect(seoPage.locator('.case-scope-box')).toBeVisible()
  await seoPage
    .getByRole('button', { name: /Inspect implementation specifications/i })
    .click()
  await expect(seoPage.locator('.case-deepdive-table')).toBeVisible()
  await expect(
    seoPage.locator('.case-rail-resume'),
  ).toHaveAttribute('href', '/assets/Gaurav.pdf')
  await expect(seoPage.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${PRODUCTION_ORIGIN}/projects/civicresolve-ai`,
  )
  await expect(seoPage.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    `${PRODUCTION_ORIGIN}/og/civicresolve-ai.png`,
  )
  await seoPage
    .getByRole('button', { name: 'Share project URL', exact: true })
    .click()
  await expect(seoPage.locator('.case-share-fallback')).toContainText(
    '/projects/civicresolve-ai',
  )

  await seoPage
    .getByRole('button', { name: 'Return to portfolio', exact: true })
    .click()
  await expect(seoPage.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${PRODUCTION_ORIGIN}/`,
  )

  // Verify ProjectIndex share fallback when clipboard throws
  await seoPage
    .locator('#projects')
    .getByRole('button', { name: 'Technical summary · CivicResolve AI' })
    .first()
    .click()
  await seoPage.locator('#projects .stage-share-icon').first().click()
  await expect(
    seoPage.locator('#projects .stage-share-icon').first(),
  ).toContainText('Copy URL manually')

  // Verify distinct wide topology layout on /projects/three-tier-aws
  await seoPage.goto(`${url}/projects/three-tier-aws`, {
    waitUntil: 'networkidle',
  })
  await expect(seoPage.locator('.case-hero-band')).toHaveAttribute(
    'data-layout',
    'topology-wide',
  )
  await seoPage.screenshot({ path: 'docs/preview/case-study-aws.png' })

  await seoPage.goto(`${url}/`, { waitUntil: 'networkidle' })

  // Unknown route check via pushState + reload simulation
  await seoPage.evaluate(() => {
    window.history.pushState(null, '', '/projects/does-not-exist')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(seoPage.getByRole('heading', { level: 1 })).toHaveText(
    'Page not found.',
  )
  await audit(seoPage, 'Client 404 Not Found state')
  await seoPage.getByRole('link', { name: 'Back to portfolio' }).click()
  await expect(seoPage.locator('#intro-name')).toBeVisible()

  // 7-width cross-viewport horizontal overflow sweep (320, 360, 390, 768, 1024, 1440, 1920)
  for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
    await seoPage.setViewportSize({ width, height: 844 })
    await seoPage.goto(`${url}/`, { waitUntil: 'networkidle' })
    const homeOverflow = await seoPage.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    assert.equal(homeOverflow, false, `Horizontal overflow on home at ${width}px`)

    await seoPage.goto(`${url}/projects/mortgage-ai`, {
      waitUntil: 'networkidle',
    })
    const caseOverflow = await seoPage.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    assert.equal(caseOverflow, false, `Horizontal overflow on case study at ${width}px`)
  }
  await seoCtx.close()

  checks.push(
    'Production & preview SEO HTML, 7x 1200x630 OG PNGs, JSON-LD graphs, sitemap & robots, clipboard fallback, 404 route handling, and 320-1920px zero-overflow sweep',
  )
}
