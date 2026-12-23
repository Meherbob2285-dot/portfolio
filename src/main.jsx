import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './site.css'

// A tab left open while a new version goes live still asks for the old files.
// Fetch the new version once; the address stays the same, so the visitor lands on the same project.
addEventListener('vite:preloadError', () => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('refreshed') || 0) < 60000) return
    sessionStorage.setItem('refreshed', Date.now())
    location.reload()
  } catch { /* no storage: the demo shows its own message instead */ }
})

createRoot(document.getElementById('root')).render(<App />)
