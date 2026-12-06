import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

let unloading = false

if (typeof window !== 'undefined') {
  const markUnloading = () => {
    unloading = true
  }
  const resetUnloading = () => {
    unloading = false
  }
  window.addEventListener('beforeunload', markUnloading)
  window.addEventListener('pagehide', markUnloading)
  window.addEventListener('pageshow', resetUnloading)
  window.addEventListener('vite:preloadError', (event) => {
    if (isPageUnloading()) {
      event.preventDefault()
    }
  })
}

export function isPageUnloading(): boolean {
  return (
    unloading ||
    (typeof document !== 'undefined' && document.visibilityState === 'hidden')
  )
}

function NoopFallback() {
  return null
}

/** Wrap React.lazy so mid-navigation Vite chunk/CSS preload aborts fail quietly when unloading. */
export function lazySafe<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
): LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      const mod = await loader()
      if (mod && typeof mod === 'object' && 'default' in mod && mod.default) {
        return mod
      }
      if (isPageUnloading()) {
        return { default: NoopFallback as unknown as T }
      }
      throw new Error('Lazy module resolved without default export')
    } catch (err) {
      if (isPageUnloading()) {
        return { default: NoopFallback as unknown as T }
      }
      throw err
    }
  })
}
