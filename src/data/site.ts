import type { Project } from './projects'

export const PRODUCTION_ORIGIN = 'https://gaurav-ojha-portfolio.netlify.app'
export const PREVIEW_ORIGIN =
  'https://gaurav-ojha-engineering-preview.berrymink1.chatgpt.site'

export const SITE_NAME = 'Gaurav Ojha — Engineering Portfolio'
export const SITE_TITLE = 'Gaurav Ojha — AI/ML & Software Engineering'
export const SITE_DESCRIPTION =
  "Gaurav Ojha's engineering portfolio: machine learning pipelines, explainable underwriting, real-time computer vision, full-stack software systems and dual-zone AWS infrastructure."

export const PERSON_NAME = 'Gaurav Ojha'
export const GITHUB_URL = 'https://github.com/Gaurav-Ojha65'
export const LINKEDIN_URL = 'https://www.linkedin.com/in/gaurav-ojha18/'
export const MAIN_OG_PATH = '/og-image.png'

export type SiteConfig = {
  origin: string
  isPreview: boolean
  robots: 'index, follow' | 'noindex, nofollow'
}

export function normalizeOrigin(raw?: string): string {
  const value = (raw || '').trim().replace(/\/+$/, '')
  return value || PRODUCTION_ORIGIN
}

export function resolveSiteConfig(
  env: Record<string, string | undefined> = {},
): SiteConfig {
  const context = (env.CONTEXT || '').toLowerCase()
  const mode = (env.VITE_SITE_ENV || env.SITE_ENV || '').toLowerCase()
  const explicit = env.VITE_SITE_URL || env.SITE_URL

  const isPreview =
    mode === 'preview' ||
    context === 'deploy-preview' ||
    context === 'branch-deploy' ||
    (!!explicit && explicit.includes('chatgpt.site'))

  const previewHost =
    explicit ||
    env.DEPLOY_PRIME_URL ||
    (env.URL && env.URL !== PRODUCTION_ORIGIN ? env.URL : undefined) ||
    PREVIEW_ORIGIN
  const prodHost = explicit || env.URL || PRODUCTION_ORIGIN
  const origin = normalizeOrigin(isPreview ? previewHost : prodHost)

  return {
    origin,
    isPreview,
    robots: isPreview ? 'noindex, nofollow' : 'index, follow',
  }
}

export function projectOgPath(slug: string): string {
  return '/og/' + slug + '.png'
}

export type PageSeoMeta = {
  title: string
  description: string
  canonicalUrl: string
  ogType: 'website' | 'article'
  ogImageUrl: string
  ogImageAlt: string
}

export function homePageMeta(origin: string): PageSeoMeta {
  const base = normalizeOrigin(origin)
  return {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    canonicalUrl: base + '/',
    ogType: 'website',
    ogImageUrl: base + MAIN_OG_PATH,
    ogImageAlt:
      'Gaurav Ojha — AI/ML & Software Engineering. Building intelligence into software.',
  }
}

export function projectPageMeta(project: Project, origin: string): PageSeoMeta {
  const base = normalizeOrigin(origin)
  const desc = `${project.subtitle}. ${project.description}`
  return {
    title: `${project.title} — Case Study | Gaurav Ojha`,
    description: desc,
    canonicalUrl: base + '/projects/' + project.slug,
    ogType: 'article',
    ogImageUrl: base + projectOgPath(project.slug),
    ogImageAlt: `${project.title} — ${project.subtitle} engineering case study preview`,
  }
}

const KNOWN_LANGUAGES = new Set([
  'Python',
  'Java',
  'TypeScript',
  'JavaScript',
  'SQL',
])

export function buildHomeJsonLd(
  origin: string,
  projects: readonly Project[],
): Record<string, unknown> {
  const base = normalizeOrigin(origin)
  const personId = base + '/#person'
  const websiteId = base + '/#website'

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': personId,
        name: PERSON_NAME,
        url: base + '/',
        email: 'mailto:gauravojhavaranasi@gmail.com',
        jobTitle: 'B.Tech CSE Student · AI/ML & Software Engineering',
        image: base + '/gaurav-portrait.webp',
        affiliation: {
          '@type': 'CollegeOrUniversity',
          name: 'Lovely Professional University',
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Phagwara',
            addressRegion: 'Punjab',
            addressCountry: 'IN',
          },
        },
        sameAs: [GITHUB_URL, LINKEDIN_URL],
        knowsAbout: [
          'Machine Learning',
          'Natural Language Processing',
          'Computer Vision',
          'Software Engineering',
          'Spring Boot',
          'FastAPI',
          'React',
          'AWS',
          'Terraform',
          'Ansible',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: SITE_NAME,
        url: base + '/',
        inLanguage: 'en',
        author: { '@id': personId },
      },
      {
        '@type': 'ProfilePage',
        '@id': base + '/#profilepage',
        url: base + '/',
        name: SITE_TITLE,
        description: SITE_DESCRIPTION,
        isPartOf: { '@id': websiteId },
        mainEntity: { '@id': personId },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: base + MAIN_OG_PATH,
          width: 1200,
          height: 630,
        },
      },
      {
        '@type': 'ItemList',
        '@id': base + '/#projects-list',
        name: 'Selected Engineering Projects',
        numberOfItems: projects.length,
        itemListElement: projects.map((project, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'SoftwareSourceCode',
            name: project.title,
            description: `${project.subtitle}. ${project.description}`,
            url: base + '/projects/' + project.slug,
            codeRepository: project.repo,
            programmingLanguage: project.skills.filter((s) =>
              KNOWN_LANGUAGES.has(s),
            ),
            author: { '@id': personId },
          },
        })),
      },
    ],
  }
}

export const BEHIND_ENGINEERING_PATH = '/behind-the-engineering'

export function behindEngineeringMeta(origin: string): PageSeoMeta {
  const base = normalizeOrigin(origin)
  return {
    title: 'Behind the Engineering — Portfolio Architecture & Benchmarks | Gaurav Ojha',
    description:
      'Technical case study of Portfolio V4: React 19, TypeScript, WebGL2 relief shaders, procedural Three.js PBR hardware, lazy loading, visual evolution diffs, automated tests, and honest AI-assisted workflow transparency.',
    canonicalUrl: base + BEHIND_ENGINEERING_PATH,
    ogType: 'article',
    ogImageUrl: base + MAIN_OG_PATH,
    ogImageAlt: 'Behind the Engineering — Gaurav Ojha Portfolio Architecture & Benchmarks',
  }
}

export function buildBehindEngineeringJsonLd(
  origin: string,
): Record<string, unknown> {
  const base = normalizeOrigin(origin)
  const pageUrl = base + BEHIND_ENGINEERING_PATH
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': pageUrl + '#article',
        headline: 'Behind the Engineering — Portfolio Architecture & Benchmarks',
        description:
          'Application architecture, rendering pipeline, performance gating, solved defects, dated browser checks, and development transparency for Portfolio V4.',
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        author: {
          '@type': 'Person',
          '@id': base + '/#person',
          name: PERSON_NAME,
          url: base + '/',
        },
        isPartOf: {
          '@type': 'WebSite',
          url: base + '/',
          name: SITE_NAME,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Portfolio',
            item: base + '/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Behind the Engineering',
            item: pageUrl,
          },
        ],
      },
    ],
  }
}

export function buildProjectJsonLd(
  project: Project,
  origin: string,
): Record<string, unknown> {
  const base = normalizeOrigin(origin)
  const pageUrl = base + '/projects/' + project.slug
  const personId = base + '/#person'
  const sameAs = [
    project.repo,
    ...(project.live ? [project.live] : []),
    project.evidence,
  ]

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['SoftwareSourceCode', 'CreativeWork'],
        '@id': pageUrl + '#work',
        name: project.title,
        headline: `${project.title} — ${project.subtitle}`,
        description: `${project.subtitle}. ${project.description}`,
        url: pageUrl,
        mainEntityOfPage: pageUrl,
        codeRepository: project.repo,
        sameAs,
        image: {
          '@type': 'ImageObject',
          url: base + projectOgPath(project.slug),
          width: 1200,
          height: 630,
        },
        screenshot: base + project.image,
        keywords: project.skills.join(', '),
        programmingLanguage: project.skills.filter((s) =>
          KNOWN_LANGUAGES.has(s),
        ),
        author: {
          '@type': 'Person',
          '@id': personId,
          name: PERSON_NAME,
          url: base + '/',
        },
        isPartOf: {
          '@type': 'WebSite',
          url: base + '/',
          name: SITE_NAME,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Portfolio',
            item: base + '/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Projects',
            item: base + '/#projects',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: project.title,
            item: pageUrl,
          },
        ],
      },
    ],
  }
}
