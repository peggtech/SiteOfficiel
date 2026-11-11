import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

function CleanSectionNavigation() {
  useEffect(() => {
    const cleanHash = () => {
      const hash = window.location.hash
      if (!hash || hash === '#') return
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (!target) return
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      requestAnimationFrame(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }

    const handleClick = (event) => {
      const link = event.target.closest('a[href]')
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return
      const destination = new URL(link.href, window.location.href)
      if (destination.origin !== window.location.origin || !destination.hash) return
      if (destination.hash === '#') {
        event.preventDefault()
        return
      }
      const target = document.getElementById(decodeURIComponent(destination.hash.slice(1)))
      if (!target) return
      event.preventDefault()
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    document.addEventListener('click', handleClick)
    cleanHash()
    return () => document.removeEventListener('click', handleClick)
  }, [])

  return null
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CleanSectionNavigation />
    <App />
  </StrictMode>,
)
