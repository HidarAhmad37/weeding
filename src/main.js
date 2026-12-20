import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/great-vibes/latin-400.css'
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { wedding } from './config/wedding'
import designCardUrl from './assets/Designer.webp'
import introVideoUrl from './assets/into_video_Trim.mp4'
import backgroundUrl from './assets/Background_images.webp'

function revealApp() {
  document.body.classList.remove('fonts-loading')
  document.body.classList.add('fonts-ready')
  document.getElementById('loading-screen')?.classList.add('is-hidden')
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = async () => {
      try {
        if (image.decode) await image.decode()
      } catch {}
      resolve()
    }
    image.onerror = reject
    image.src = url
  })
}

function loadVideo(url) {
  return fetch(url).then(response => {
    if (!response.ok) throw new Error(`Unable to preload video (${response.status})`)
  })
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
      if (config[key] && typeof config[key] === 'object' && !Array.isArray(config[key]) && typeof config[key] !== 'string') {
        const safe = Object.fromEntries(Object.entries(config[key]).filter(([k,v]) => !['__proto__','prototype','constructor'].includes(k) && typeof v === 'string'))
        wedding[key] = { ...wedding[key], ...safe }
      }
    }
  } catch (error) {
    console.warn('Using bundled wedding configuration:', error.message)
  }

  document.documentElement.lang = wedding.language || 'en'
  document.documentElement.dir = wedding.direction === 'rtl' ? 'rtl' : 'ltr'

  try {
    const assetResults = await Promise.allSettled([
      Promise.all([
        document.fonts.load('400 16px "Cormorant Garamond"'),
        document.fonts.load('500 16px "Cormorant Garamond"'),
        document.fonts.load('600 16px "Cormorant Garamond"'),
        document.fonts.load('400 16px "Great Vibes"')
      ]),
      document.fonts.ready,
      loadImage(designCardUrl),
      loadImage(backgroundUrl),
      loadVideo(introVideoUrl)
    ])
    const failures = assetResults.filter(result => result.status === 'rejected')
    if (failures.length) console.warn('Some invitation assets could not be prepared:', failures)
  } finally {
    createApp(App).mount('#app')
    revealApp()
  }
}

start()
