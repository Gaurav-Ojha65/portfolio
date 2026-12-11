import { createRoot } from 'react-dom/client'
import './lazySafe'
import App from './App'
import PortfolioErrorBoundary from './PortfolioErrorBoundary'
import './styles.css'
import './cinematic-hero.css'

createRoot(document.getElementById('root')!).render(
  <PortfolioErrorBoundary>
    <App />
  </PortfolioErrorBoundary>,
)
