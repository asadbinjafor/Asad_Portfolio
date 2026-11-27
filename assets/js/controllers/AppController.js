/* Native anchor scrolling uses the fixed header offset from styles.css. */
(() => {
   const header = document.getElementById('header')
   const sections = Array.from(document.querySelectorAll('main > section[id]'), section => ({
      section,
      link: document.querySelector(`.nav__link[href="#${section.id}"]`),
      top: 0,
      bottom: 0,
   }))

   window.getScrollOffset = () => header ? header.offsetHeight + 12 : 72

   let previousOffset = 0
   let activeLink = null
   let metricsDirty = true
   let frame = 0

   function updateScrollState() {
      frame = 0
      const y = window.scrollY
      if (metricsDirty) {
         const offset = window.getScrollOffset()
         for (const entry of sections) {
            const rect = entry.section.getBoundingClientRect()
            entry.top = y + rect.top - offset
            entry.bottom = entry.top + rect.height
         }
         if (offset !== previousOffset) {
            document.documentElement.style.setProperty('--scroll-offset', `${offset}px`)
            previousOffset = offset
         }
         metricsDirty = false
      }

      // Browsers round anchor destinations to the nearest scrollable pixel.
      const link = sections.find(entry => y + 0.5 >= entry.top && y + 0.5 < entry.bottom)?.link ?? null
      if (link !== activeLink) {
         activeLink?.classList.remove('active-link')
         link?.classList.add('active-link')
         activeLink = link
      }
      header?.classList.toggle('scroll-header', y >= 50)
   }

   function queueScrollState() {
      if (!frame) frame = requestAnimationFrame(updateScrollState)
   }

   function invalidateMetrics() {
      metricsDirty = true
      queueScrollState()
   }

   window.addEventListener('scroll', queueScrollState, { passive: true })
   window.addEventListener('resize', invalidateMetrics, { passive: true })
   window.addEventListener('pageshow', invalidateMetrics)
   if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(invalidateMetrics)
      for (const { section } of sections) observer.observe(section)
      if (header) observer.observe(header)
   }
   document.fonts?.ready.then(invalidateMetrics)
   queueScrollState()
})()
