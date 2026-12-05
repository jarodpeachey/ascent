// Tiny hash router — works anywhere (incl. Netlify + iOS home-screen) with no config.
import { useEffect, useState } from 'react'

const parse = () => (window.location.hash.replace(/^#/, '') || '/').split('/').filter(Boolean)

export function useRoute() {
  const [parts, setParts] = useState(parse)
  useEffect(() => {
    const on = () => {
      setParts(parse())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return parts
}

export const navigate = (path) => {
  window.location.hash = path
}

export const replace = (path) => {
  history.replaceState(null, '', `#${path}`)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export const goBack = (fallback = '/') => {
  if (history.length > 1) history.back()
  else navigate(fallback)
}
