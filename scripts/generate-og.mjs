import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'
import { projects } from '../src/data/projects.ts'

const outRoot = path.resolve('public')
const outProj = path.join(outRoot, 'og')
fs.mkdirSync(outProj, { recursive: true })

function dataUri(relPath, mime) {
  const buf = fs.readFileSync(path.join(outRoot, relPath))
  return `data:${mime};base64,${buf.toString('base64')}`
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const portraitUri = dataUri('gaurav-portrait.webp', 'image/webp')
const fontDir = path.resolve('node_modules/@fontsource-variable')
const bricolageUri = `data:font/woff2;base64,${fs
  .readFileSync(
    path.join(
      fontDir,
      'bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2',
    ),
  )
  .toString('base64')}`
const geistUri = `data:font/woff2;base64,${fs
  .readFileSync(path.join(fontDir, 'geist/files/geist-latin-wght-normal.woff2'))
  .toString('base64')}`

const fontFaces = `
  @font-face {
    font-family: 'Bricolage Grotesque Variable';
    src: url('${bricolageUri}') format('woff2-variations');
    font-weight: 200 800;
  }
  @font-face {
    font-family: 'Geist Variable';
    src: url('${geistUri}') format('woff2-variations');
    font-weight: 100 900;
  }
`

const verifiedBadges = {
  civic: ['83.80% Validation Acc', '0.7453 Macro-F1', 'HTTP 409 Locking'],
  mortgage: ['0.9438 XGBoost AUC', 'SHAP & Fairlearn', '10k Monte Carlo'],
  asl: ['21 XYZ Landmarks', 'PyTorch Classifier', 'J/Z Motion + Speech'],
  aws: ['2-AZ AWS VPC', 'Terraform IaC', 'Ansible + Bastion'],
  college: ['Next.js + Express', 'PostgreSQL Store', 'JWT Shortlist'],
  banker: ["Banker's Algorithm", 'Wait-For Graph', 'CPU & Page Policies'],
}

function renderMainCard() {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  ${fontFaces}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background:
      radial-gradient(680px 460px at 78% 42%, rgba(237, 191, 119, 0.2), transparent 68%),
      radial-gradient(620px 380px at 14% 12%, rgba(237, 191, 119, 0.11), transparent 70%),
      linear-gradient(155deg, #070b0f 0%, #0d161f 58%, #090e13 100%);
    color: #f4f2ec;
    font-family: 'Geist Variable', 'Segoe UI', sans-serif;
    position: relative;
    padding: 58px 64px;
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 44px;
    align-items: center;
  }
  .frame-line {
    position: absolute; inset: 22px;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 20px;
    pointer-events: none;
  }
  .brand {
    display: flex; align-items: center; gap: 12px;
    font-size: 15px; font-weight: 700; letter-spacing: 0.14em;
    color: #f3ce8e; text-transform: uppercase;
  }
  .monogram {
    width: 36px; height: 36px; border-radius: 999px;
    display: inline-flex; align-items: center; justify-content: center;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(237,191,119,0.45);
    color: #f4f2ec; font-size: 13px; letter-spacing: -0.04em;
    white-space: nowrap;
  }
  .monogram span { color: #edbf77; }
  h1 {
    margin-top: 26px;
    font-family: 'Bricolage Grotesque Variable', sans-serif;
    font-size: 86px; font-weight: 800; line-height: 0.94;
    letter-spacing: -0.048em;
    color: #f4f2ec;
  }
  .last { color: #edbf77; display: block; }
  .tagline {
    margin-top: 22px;
    font-size: 33px; line-height: 1.15; letter-spacing: -0.025em;
    color: #e7ecef; font-weight: 600;
  }
  .tagline em {
    font-family: Georgia, 'Times New Roman', serif;
    font-style: italic; font-weight: 400; color: #f3ce8e;
  }
  .domains {
    margin-top: 26px;
    display: flex; gap: 10px; flex-wrap: wrap;
  }
  .domains span {
    font-size: 13.5px; font-weight: 600; letter-spacing: 0.03em;
    color: #cad5dd;
    padding: 7px 14px; border-radius: 999px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.14);
  }
  .portrait-stage {
    position: relative;
    height: 440px;
    display: grid;
    place-items: center;
  }
  .ring {
    width: 386px; height: 386px; border-radius: 999px;
    background: radial-gradient(circle at 46% 38%, rgba(237,191,119,0.22), rgba(16,24,32,0.85) 68%);
    border: 1.5px solid rgba(237,191,119,0.46);
    box-shadow: 0 34px 74px rgba(0,0,0,0.58);
    overflow: hidden;
    position: relative;
  }
  .ring img {
    width: 100%; height: 100%;
    object-fit: cover;
    object-position: 39% 18%;
    transform: scale(1.12);
    filter: contrast(1.04) saturate(0.95);
  }
  .ring::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(180deg, transparent 58%, rgba(9,14,19,0.72) 100%);
  }
</style>
</head>
<body>
  <div class="frame-line"></div>
  <div>
    <div class="brand">
      <div class="monogram">G<span>/</span>O</div>
      <span>AI/ML &amp; Software Engineering</span>
    </div>
    <h1>Gaurav<span class="last">Ojha</span></h1>
    <p class="tagline">Building intelligence<br />into <em>software.</em></p>
    <div class="domains">
      <span>Machine Learning</span>
      <span>Backend Systems</span>
      <span>Cloud Infrastructure</span>
    </div>
  </div>
  <div class="portrait-stage">
    <div class="ring">
      <img src="${portraitUri}" alt="Gaurav Ojha" />
    </div>
  </div>
</body>
</html>`
}

function renderProjectCard(project, index) {
  const imgUri = dataUri(project.image.replace(/^\//, ''), 'image/webp')
  const tags = verifiedBadges[project.id] || project.skills.slice(0, 3)
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  ${fontFaces}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background:
      radial-gradient(680px 440px at 84% 28%, rgba(237, 191, 119, 0.16), transparent 68%),
      linear-gradient(155deg, #080c11 0%, #101923 62%, #090d12 100%);
    color: #f4f2ec;
    font-family: 'Geist Variable', 'Segoe UI', sans-serif;
    position: relative;
    padding: 54px 60px;
    display: grid;
    grid-template-columns: 0.94fr 1.06fr;
    gap: 40px;
    align-items: center;
  }
  .frame-line {
    position: absolute; inset: 22px;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 20px;
    pointer-events: none;
  }
  .eyebrow {
    font-family: Consolas, monospace;
    font-size: 13px; font-weight: 700; letter-spacing: 0.13em;
    text-transform: uppercase; color: #f3ce8e;
  }
  h1 {
    margin-top: 16px;
    font-family: 'Bricolage Grotesque Variable', sans-serif;
    font-size: 56px; font-weight: 800; line-height: 1.02;
    letter-spacing: -0.04em; color: #f4f2ec;
  }
  .subtitle {
    margin-top: 10px;
    font-family: Georgia, 'Times New Roman', serif;
    font-style: italic; font-size: 26px; color: #edbf77;
  }
  .desc {
    margin-top: 18px;
    font-size: 18px; line-height: 1.48; color: #cbd5dc;
    display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
  }
  .chips {
    margin-top: 24px;
    display: flex; flex-wrap: wrap; gap: 9px;
  }
  .chips span {
    padding: 6px 13px; border-radius: 999px;
    font-family: Consolas, monospace; font-size: 12.5px; font-weight: 600;
    color: #f4f2ec;
    background: rgba(237,191,119,0.13);
    border: 1px solid rgba(237,191,119,0.38);
  }
  .footer {
    margin-top: 28px; padding-top: 16px;
    border-top: 1px solid rgba(255,255,255,0.12);
    font-size: 14px; color: #9fb0bc;
    display: flex; justify-content: space-between;
  }
  .footer strong { color: #f4f2ec; }
  .shot-frame {
    padding: 16px;
    border-radius: 18px;
    background: rgba(255,255,255,0.035);
    border: 1px solid rgba(237,191,119,0.28);
    box-shadow: 0 28px 60px rgba(0,0,0,0.5);
  }
  .shot-inner {
    border-radius: 10px;
    overflow: hidden;
    background: #0d1620;
    aspect-ratio: 16 / 10;
    padding: 8px;
    display: grid;
    place-items: center;
  }
  .shot-inner img {
    width: 100%; height: 100%;
    object-fit: contain;
    object-position: center;
    border-radius: 6px;
  }
</style>
</head>
<body>
  <div class="frame-line"></div>
  <div>
    <p class="eyebrow">02 // CASE STUDY ${String(index + 1).padStart(2, '0')} · ${escapeHtml(project.category)}</p>
    <h1>${escapeHtml(project.title)}</h1>
    <p class="subtitle">${escapeHtml(project.subtitle)}</p>
    <p class="desc">${escapeHtml(project.description)}</p>
    <div class="chips">
      ${tags.map((t) => `<span>${escapeHtml(t)}</span>`).join('')}
    </div>
    <div class="footer">
      <span><strong>Gaurav Ojha</strong> · Portfolio Case Study</span>
      <span>/projects/${escapeHtml(project.slug)}</span>
    </div>
  </div>
  <div class="shot-frame">
    <div class="shot-inner">
      <img src="${imgUri}" alt="${escapeHtml(project.title)}" />
    </div>
  </div>
</body>
</html>`
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })

await page.setContent(renderMainCard(), { waitUntil: 'load' })
await page.screenshot({ path: path.join(outRoot, 'og-image.png') })

for (const [i, project] of projects.entries()) {
  await page.setContent(renderProjectCard(project, i), { waitUntil: 'load' })
  await page.screenshot({ path: path.join(outProj, `${project.slug}.png`) })
}

await browser.close()
console.log('Generated main og-image.png + 6 project cards in public/og/')
