import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/great-vibes/latin-400.css'
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { wedding } from './config/wedding'

const FONT_LOAD_TIMEOUT_MS = 3000

function revealApp() {
  document.body.classList.remove('fonts-loading')
  document.body.classList.add('fonts-ready')
}

async function start() {
  try {
    const response = await fetch(import.meta.env.BASE_URL + 'wedding-config.json', { cache: 'no-store' })
    if (!response.ok) throw new Error('Wedding configuration unavailable')
    const config = await response.json()
    if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Invalid configuration')
    for (const key of ['groom','bride','date','displayDate','time','venue','address','invitation','music','mapUrl','language','direction']) {
      if (typeof config[key] === 'string') wedding[key] = config[key]
    }
    for (const key of ['theme','labels']) {
      if (config[key] && typeof config[key] === 'object' && !Array.isArray(config[key])) {
        const safe = Object.fromEntries(Object.entries(config[key]).filter(([k,v]) => !['__proto__','prototype','constructor'].includes(k) && typeof v === 'string'))
        wedding[key] = { ...wedding[key], ...safe }
      }
    }
  } catch (error) {
    console.warn('Using bundled wedding configuration:', error.message)
  }
  document.documentElement.lang = wedding.language || 'en'
  document.documentElement.dir = wedding.direction === 'rtl' ? 'rtl' : 'ltr'
  createApp(App).mount('#app')

  try {
    await Promise.race([
      (async () => {
        await Promise.all([
          document.fonts.load('400 16px "Cormorant Garamond"'),
          document.fonts.load('500 16px "Cormorant Garamond"'),
          document.fonts.load('600 16px "Cormorant Garamond"'),
          document.fonts.load('400 16px "Great Vibes"')
        ])
        await document.fonts.ready
      })(),
      new Promise(resolve => window.setTimeout(resolve, FONT_LOAD_TIMEOUT_MS))
    ])
  } catch (error) {
    console.warn('Unable to wait for all fonts:', error)
  } finally {
    revealApp()
  }
}
start()