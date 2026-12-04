import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { projects } from './src/data/projects'

function staticCaseStudyRoutes(): Plugin {
  return {
    name: 'static-case-study-routes',
    closeBundle() {
      const distDir = fileURLToPath(new URL('./dist', import.meta.url))
      const baseHtmlPath = path.join(distDir, 'index.html')
      if (!fs.existsSync(baseHtmlPath)) return
      const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8')

      const escapeAttr = (value: string) =>
        value
          .replace(/&/g, '&amp;')
          .replace(/"/g, '&quot;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')

      for (const project of projects) {
        const routeDir = path.join(distDir, 'projects', project.slug)
        fs.mkdirSync(routeDir, { recursive: true })
        const title = escapeAttr(`${project.title} — Case Study | Gaurav Ojha`)
        const desc = escapeAttr(`${project.subtitle}. ${project.description}`)
        const routeHtml = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
          .replace(
            /<meta\s+name="description"[\s\S]*?\/>/,
            `<meta\n      name="description"\n      content="${desc}"\n    />`,
          )
          .replace(
            /<meta\s+property="og:title"[\s\S]*?\/>/,
            `<meta\n      property="og:title"\n      content="${title}"\n    />`,
          )
          .replace(
            /<meta\s+property="og:description"[\s\S]*?\/>/,
            `<meta\n      property="og:description"\n      content="${desc}"\n    />`,
          )
        fs.writeFileSync(path.join(routeDir, 'index.html'), routeHtml)
      }
    },
  }
}

export default defineConfig({
  plugins: [staticCaseStudyRoutes()],
})
