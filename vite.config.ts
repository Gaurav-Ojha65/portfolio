import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { projects } from './src/data/projects'
import {
  BEHIND_ENGINEERING_PATH,
  behindEngineeringMeta,
  buildBehindEngineeringJsonLd,
  buildHomeJsonLd,
  buildProjectJsonLd,
  homePageMeta,
  projectPageMeta,
  resolveSiteConfig,
  type PageSeoMeta,
} from './src/data/site'

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeJsonScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

function applySeoToHtml(
  html: string,
  meta: PageSeoMeta,
  robots: string,
  jsonLd: unknown,
): string {
  const title = escapeAttr(meta.title)
  const desc = escapeAttr(meta.description)
  const url = escapeAttr(meta.canonicalUrl)
  const ogImg = escapeAttr(meta.ogImageUrl)
  const ogAlt = escapeAttr(meta.ogImageAlt)

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
      `<meta name="robots" content="${escapeAttr(robots)}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${url}" />`,
    )
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${desc}" />`,
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="${escapeAttr(meta.ogType)}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${url}" />`,
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${title}" />`,
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${desc}" />`,
    )
    .replace(
      /<meta\s+property="og:image"[\s\S]*?\/>/,
      `<meta property="og:image" content="${ogImg}" />`,
    )
    .replace(
      /<meta\s+property="og:image:alt"[\s\S]*?\/>/,
      `<meta property="og:image:alt" content="${ogAlt}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"[\s\S]*?\/>/,
      `<meta name="twitter:title" content="${title}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/,
      `<meta name="twitter:description" content="${desc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"[\s\S]*?\/>/,
      `<meta name="twitter:image" content="${ogImg}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image:alt"[\s\S]*?\/>/,
      `<meta name="twitter:image:alt" content="${ogAlt}" />`,
    )
    .replace(
      /<script\s+id="structured-data"\s+type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="structured-data" type="application/ld+json">${escapeJsonScript(jsonLd)}</script>`,
    )
}

function productionSeoPlugin(): Plugin {
  const site = resolveSiteConfig(process.env)
  let outDir = fileURLToPath(new URL('./dist', import.meta.url))

  return {
    name: 'production-seo-plugin',
    configResolved(resolved) {
      outDir = path.resolve(resolved.root, resolved.build.outDir)
    },
    transformIndexHtml(html) {
      return applySeoToHtml(
        html,
        homePageMeta(site.origin),
        site.robots,
        buildHomeJsonLd(site.origin, projects),
      )
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || '/').split('?')[0]
        if (/^\/behind-the-engineering\/?$/.test(pathname)) {
          const beHtml = path.join(
            outDir,
            'behind-the-engineering',
            'index.html',
          )
          if (fs.existsSync(beHtml)) {
            res.statusCode = 200
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(fs.readFileSync(beHtml, 'utf8'))
            return
          }
        }
        const match = pathname.match(/^\/projects\/([a-z0-9-]+)\/?$/)
        if (match) {
          const candidate = path.join(outDir, 'projects', match[1], 'index.html')
          if (fs.existsSync(candidate)) {
            res.statusCode = 200
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(fs.readFileSync(candidate, 'utf8'))
            return
          }
          const notFound = path.join(outDir, '404.html')
          if (fs.existsSync(notFound)) {
            res.statusCode = 404
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(fs.readFileSync(notFound, 'utf8'))
            return
          }
        }
        next()
      })
    },
    closeBundle() {
      const distDir = outDir
      const baseHtmlPath = path.join(distDir, 'index.html')
      if (!fs.existsSync(baseHtmlPath)) return

      const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8')
      const homeHtml = applySeoToHtml(
        baseHtml,
        homePageMeta(site.origin),
        site.robots,
        buildHomeJsonLd(site.origin, projects),
      )
      fs.writeFileSync(baseHtmlPath, homeHtml)

      for (const project of projects) {
        const routeDir = path.join(distDir, 'projects', project.slug)
        fs.mkdirSync(routeDir, { recursive: true })
        const routeHtml = applySeoToHtml(
          baseHtml,
          projectPageMeta(project, site.origin),
          site.robots,
          buildProjectJsonLd(project, site.origin),
        )
        fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml)
      }

      const beDir = path.join(distDir, 'behind-the-engineering')
      fs.mkdirSync(beDir, { recursive: true })
      fs.writeFileSync(
        path.join(beDir, 'index.html'),
        applySeoToHtml(
          baseHtml,
          behindEngineeringMeta(site.origin),
          site.robots,
          buildBehindEngineeringJsonLd(site.origin),
        ),
      )

      const robotsTxt = site.isPreview
        ? `User-agent: *\nAllow: /\nDisallow: /404.html\n`
        : `User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${site.origin}/sitemap.xml\n`
      fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt)
      if (site.isPreview) {
        fs.writeFileSync(
          path.join(distDir, '_headers'),
          '/*\n  X-Robots-Tag: noindex, nofollow\n',
        )
      }

      const sitemapUrls = [
        { loc: `${site.origin}/`, priority: '1.0' },
        { loc: `${site.origin}${BEHIND_ENGINEERING_PATH}`, priority: '0.85' },
        ...projects.map((p) => ({
          loc: `${site.origin}/projects/${p.slug}`,
          priority: '0.9',
        })),
      ]
      const sitemapXml =
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        sitemapUrls
          .map(
            (u) =>
              `  <url><loc>${escapeAttr(u.loc)}</loc><priority>${u.priority}</priority></url>`,
          )
          .join('\n') +
        `\n</urlset>\n`
      fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml)
    },
  }
}

export default defineConfig(({ isPreview }) => ({
  appType: isPreview ? 'mpa' : 'spa',
  define: {
    __SITE_ORIGIN__: JSON.stringify(resolveSiteConfig(process.env).origin),
  },
  plugins: [productionSeoPlugin()],
}))
