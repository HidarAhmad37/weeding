<script setup>
import { computed, nextTick, onMounted, onBeforeUnmount, ref } from 'vue'
import { gsap } from 'gsap'
import { wedding } from './config/wedding'
import introVideoUrl from './assets/into_video_Trim.mp4'
import songUrl from './assets/song.mp3'
import designCardUrl from './assets/Designer.webp'

const scene = ref(null)
const introVideo = ref(null)
const invitation = ref(null)
const heading = ref(null)
const music = ref(null)
const opening = ref(false)
const videoStarted = ref(false)
const opened = ref(false)
const musicReady = ref(false)
const playing = ref(false)
const countdown = ref({ Days: 0, Hours: 0, Minutes: 0, Seconds: 0 })
let timer
let timeline
let observer

const initials = computed(() => [wedding.groom, wedding.bride].map(v => Array.from(String(v || '').trim())[0] || '').join(' & '))
const labels = computed(() => ({
  weddingOf: 'The wedding of', tapToOpen: 'Tap to open', theDay: 'The Day', date: 'Date', time: 'Time', venue: 'Venue', countdown: 'Countdown', until: 'Until our wedding day', days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds', location: 'Location', viewLocation: 'View location', closing: 'We look forward to celebrating with you.', ...wedding.labels
}))
const theme = computed(() => ({
  '--paper': wedding.theme?.ivory || '#f6f2ee',
  '--ink': wedding.theme?.dark || '#24232a',
  '--silver': wedding.theme?.silver || '#b7b7be',
  '--accent': wedding.theme?.accent || '#d9d5dd',
  '--envelope-light': wedding.theme?.envelopeLight || '#55535a',
  '--envelope-mid': wedding.theme?.envelopeMid || '#35333a',
  '--envelope-dark': wedding.theme?.envelopeDark || '#222126',
  '--body-font': wedding.theme?.bodyFont || "'Cormorant Garamond', Georgia, serif",
  '--script-font': wedding.theme?.scriptFont || "'Great Vibes', Georgia, cursive"
}))
const musicUrl = computed(() => songUrl)
const mapsUrl = computed(() => {
  if (typeof wedding.mapUrl === 'string' && /^https?:\/\//i.test(wedding.mapUrl)) return wedding.mapUrl
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([wedding.venue, wedding.address].filter(Boolean).join(', '))
})
function reduced() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches }
function tick() {
  const end = new Date(wedding.date).getTime()
  const total = Number.isFinite(end) ? Math.max(0, Math.floor((end - Date.now()) / 1000)) : 0
  countdown.value = { Days: Math.floor(total / 86400), Hours: Math.floor(total / 3600) % 24, Minutes: Math.floor(total / 60) % 60, Seconds: total % 60 }
}
async function showInvitation() {
  opened.value = true
  opening.value = false
  await nextTick()
  window.scrollTo(0, 0)
  if (!reduced()) gsap.fromTo(invitation.value, { autoAlpha: 0, y: 25 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power2.out' })
  heading.value?.focus({ preventScroll: true })
  if ('IntersectionObserver' in window && !reduced()) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        gsap.fromTo(entry.target, { y: 20, opacity: 0.65 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' })
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.2 })
    invitation.value?.querySelectorAll('.reveal').forEach(el => observer.observe(el))
  }
}
async function toggleMusic() {
  if (!music.value || !musicReady.value) return
  if (!music.value.paused) { music.value.pause(); return }
  try { await music.value.play() } catch { playing.value = false }
}
async function startOpeningVideo() {
  if (opened.value || opening.value) return
  opening.value = true
  videoStarted.value = true
  if (music.value?.paused) {
    try { await music.value.play() } catch { playing.value = false }
  }
  try {
    await introVideo.value?.play()
  } catch {
    opening.value = false
    videoStarted.value = false
  }
}
function finishOpeningVideo() {
  if (opened.value) return
  if (reduced()) { showInvitation(); return }
  timeline = gsap.timeline({ onComplete: showInvitation })
    .to(introVideo.value, { scale: 1.02, duration: 0.16, ease: 'power2.out' })
    .to(scene.value, { autoAlpha: 0, duration: 0.18, ease: 'power1.out' }, '-=0.08')
}
onMounted(() => {
  tick()
  timer = window.setInterval(tick, 1000)
  document.title = [wedding.groom, wedding.bride].filter(Boolean).join(' & ') + ' | Wedding Invitation'
  if (!reduced()) {
    gsap.fromTo(scene.value.querySelector('.opening-video-shell'), { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 1.35, ease: 'power3.out' })
  }
})
onBeforeUnmount(() => {
  window.clearInterval(timer)
  timeline?.kill()
  observer?.disconnect()
  music.value?.pause()
})
</script>

<template>
  <main class="wedding-app" :style="theme">
    <audio v-if="musicUrl" ref="music" :src="musicUrl" preload="metadata" loop
      @canplay="musicReady = true" @loadedmetadata="musicReady = true"
      @play="playing = true" @pause="playing = false" @error="musicReady = false; playing = false"></audio>

    <section v-if="!opened" ref="scene" class="opening-stage" @click="startOpeningVideo">
      <div class="opening-video-shell" :class="{ 'is-playing': videoStarted }">
        <video ref="introVideo" class="opening-video" :src="introVideoUrl"
          preload="auto" playsinline @ended="finishOpeningVideo"
          @error="opening = false; videoStarted = false"></video>
        <div class="opening-vignette" aria-hidden="true"></div>
        <div class="opening-prompt" :class="{ 'is-hidden': videoStarted }">
          <span>{{ labels.tapToOpen }}</span>
        </div>
      </div>
    </section>

    <div v-else ref="invitation" class="invitation-flow">
      <section class="bismillah-card" aria-label="Bismillah">
        <img :src="designCardUrl" alt="Bismillah and wedding couple" />
      </section>

      <section class="wedding-panel light cover">
        <div class="lace-edge top"></div><div class="lace-edge bottom"></div>
        <div class="panel-content">
          <p class="small-text">{{ labels.weddingOf }}</p>
          <h1 ref="heading" tabindex="-1">{{ wedding.groom }}<span>&amp;</span>{{ wedding.bride }}</h1>
          <p class="intro-text">{{ wedding.invitation }}</p>
          <p class="date-text">{{ wedding.displayDate }}</p>
          <a class="scroll-link" href="#the-day" aria-label="View wedding details">↓</a>
        </div>
      </section>

      <section id="the-day" class="wedding-panel light day">
        <div class="lace-edge top"></div><div class="lace-edge bottom"></div>
        <div class="panel-content reveal">
          <h2>{{ labels.theDay }}</h2>
          <p class="small-text">{{ labels.date }}</p><p class="detail">{{ wedding.displayDate }}</p>
          <div class="rule"></div>
          <p class="small-text">{{ labels.time }}</p><p class="detail">{{ wedding.time }}</p>
          <div class="rule"></div>
          <p class="small-text">{{ labels.venue }}</p><p class="detail">{{ wedding.venue }}</p>
        </div>
      </section>

      <section class="wedding-panel dark">
        <div class="lace-edge top"></div><div class="lace-edge bottom"></div>
        <div class="panel-content reveal">
          <h2>{{ labels.countdown }}</h2>
          <p class="intro-text">{{ labels.until }}</p>
          <div class="countdown">
            <div v-for="(value, label) in countdown" :key="label">
              <strong>{{ String(value).padStart(2, '0') }}</strong>
              <small>{{ labels[label.toLowerCase()] || label }}</small>
            </div>
          </div>
          <p class="date-text">{{ wedding.displayDate }}</p>
        </div>
      </section>

      <section class="wedding-panel light location">
        <div class="lace-edge top"></div><div class="lace-edge bottom"></div>
        <div class="panel-content reveal">
          <h2>{{ labels.location }}</h2>
          <p class="detail">{{ wedding.venue }}</p>
          <p class="intro-text">{{ wedding.address }}</p>
          <a class="map-link" :href="mapsUrl" target="_blank" rel="noopener noreferrer">{{ labels.viewLocation }} ↗</a>
          <p class="closing">{{ labels.closing }}</p>
        </div>
      </section>
    </div>
  </main>
</template>