import { Component, type ReactNode } from 'react'
import { resumeUrl } from './Navigation'

export default class PortfolioErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <main className="wrap" aria-labelledby="recovery-heading">
        <h1 id="recovery-heading">Gaurav Ojha’s portfolio couldn’t load.</h1>
        <p>You can reload this page or open my résumé and projects directly.</p>
        <div className="hero-actions">
          <button className="solid-link" onClick={() => window.location.reload()}>
            Reload page
          </button>
          <a className="quiet-link" href={resumeUrl}>Open résumé</a>
          <a className="quiet-link" href="https://github.com/Gaurav-Ojha65">GitHub</a>
        </div>
      </main>
    )
  }
}
