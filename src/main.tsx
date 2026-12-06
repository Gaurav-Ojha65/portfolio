import { createRoot } from 'react-dom/client'
import './lazySafe'
import App from './App'
import './styles.css'
import './cinematic-hero.css'

createRoot(document.getElementById('root')!).render(<App />)
