/**
 * Hero typing effect — cycles through role titles with type/erase animation
 */
(function () {
   'use strict'

   const typingEl = document.getElementById('home-typing')
   const cursorEl = document.getElementById('home-typing-cursor')

   if (!typingEl) return

   let words = []

   try {
      words = JSON.parse(typingEl.dataset.words || '[]')
   } catch {
      words = []
   }

   if (!words.length) return

   const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

   let wordIndex = 0
   let charIndex = 0
   let isDeleting = false
   let timerId = null
   let homeVisible = true
   const home = document.getElementById('home')

   const TYPE_SPEED = 72
   const DELETE_SPEED = 38
   const PAUSE_AFTER_TYPE = 2400
   const PAUSE_AFTER_DELETE = 420

   function getDelay(char, deleting) {
      if (deleting) {
         return char === ' ' ? DELETE_SPEED + 12 : DELETE_SPEED
      }

      if (char === ' ') return TYPE_SPEED + 40
      if (char === '&') return TYPE_SPEED + 28
      if (char === ',') return TYPE_SPEED + 60
      return TYPE_SPEED
   }

   function tick() {
      timerId = null
      // The motion change listener cancels the timer and sets the full title.
      if (document.hidden || !homeVisible) return
      const currentWord = words[wordIndex]
      let delay = TYPE_SPEED

      if (isDeleting) {
         typingEl.textContent = currentWord.substring(0, charIndex - 1)
         charIndex -= 1
         delay = getDelay(currentWord.charAt(charIndex), true)

         if (charIndex === 0) {
            isDeleting = false
            wordIndex = (wordIndex + 1) % words.length
            delay = PAUSE_AFTER_DELETE
         }
      } else {
         typingEl.textContent = currentWord.substring(0, charIndex + 1)
         delay = getDelay(currentWord.charAt(charIndex), false)
         charIndex += 1

         if (charIndex === currentWord.length) {
            isDeleting = true
            delay = PAUSE_AFTER_TYPE
         }
      }

      timerId = window.setTimeout(tick, delay)
   }

   function syncPlayback() {
      const paused = document.hidden || !homeVisible || motion.matches
      home?.classList.toggle('home--paused', paused)
      cursorEl?.classList.toggle('home__typing-cursor-static', motion.matches)
      if (paused) {
         window.clearTimeout(timerId)
         timerId = null
         if (motion.matches) {
            wordIndex = 0
            charIndex = words[0].length
            isDeleting = true
            if (typingEl.textContent !== words[0]) typingEl.textContent = words[0]
         }
      } else if (timerId === null) {
         if (isDeleting && charIndex === words[wordIndex].length) {
            timerId = window.setTimeout(tick, PAUSE_AFTER_TYPE)
         } else {
            tick()
         }
      }
   }

   document.addEventListener('visibilitychange', syncPlayback)
   motion.addEventListener('change', syncPlayback)

   // Offscreen typing and glow animations should not keep repainting the page
   // while a mobile visitor reads later sections.
   if (home && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
         homeVisible = entry.isIntersecting
         syncPlayback()
      })
      observer.observe(home)
   }

   syncPlayback()
})()
