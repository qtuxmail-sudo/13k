/* =====================================================
   SIVERT HØYEM · Cinematic Portfolio — interactions
   - Slow parallax on hero image
   - Scroll reveal observer
   - Splash mask synchronisation (CSS-driven, JS adds
     a touch fallback for mobile)
   - Graceful image fallbacks
===================================================== */

(() => {

  /* ---------- 0. IMAGE FALLBACKS ----------
     Missing images get a moody dark SVG so the
     atmosphere never breaks. */
  const placeholderSVG = (label = "PALE OAK") => {
    const svg = `
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 800'>
        <defs>
          <radialGradient id='g' cx='50%' cy='40%' r='80%'>
            <stop offset='0'  stop-color='#1a221d'/>
            <stop offset='1'  stop-color='#070a09'/>
          </radialGradient>
        </defs>
        <rect width='800' height='800' fill='url(#g)'/>
        <text x='50%' y='52%' fill='rgba(233,231,226,0.35)'
              font-family='Georgia, serif' font-style='italic' font-size='28'
              text-anchor='middle' dominant-baseline='middle'>${label}</text>
      </svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  };
  const placeholderURL = (label) => `url("${placeholderSVG(label)}")`;

  document.querySelectorAll("img").forEach(img => {
    img.addEventListener("error", () => {
      const label = (img.alt || "image").toUpperCase().slice(0, 28);
      img.src = placeholderSVG(label);
    }, { once: true });
  });

  // Hero CSS background fallback. We probe the URL and, if it 404s,
  // swap to an SVG so the fullscreen hero never shows blank.
  (() => {
    const probe = new Image();
    probe.onerror = () => {
      document.querySelectorAll(".hero-bg").forEach(el => {
        el.style.backgroundImage = placeholderURL("SIVERT HØYEM");
      });
    };
    probe.src = "images/hero.jpg";
  })();

  /* ---------- 1. PARALLAX ----------
     Move the hero background slowly as the user scrolls.
     We use translate3d for GPU smoothness and clamp the
     range so the image never leaves its bleed area.
  */
  const parallaxLayers = document.querySelectorAll(".hero-bg");
  const heroEl         = document.getElementById("hero");

  if (parallaxLayers.length && heroEl) {
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const heroRect = heroEl.getBoundingClientRect();
        // 0 at top of hero, 1 when bottom of hero leaves viewport
        const progress = Math.min(1, Math.max(0, -heroRect.top / heroRect.height));
        const y = progress * 80; // px
        parallaxLayers.forEach(layer => {
          layer.style.transform = `translate3d(0, ${y}px, 0) scale(1.04)`;
        });
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }


  /* ---------- 2. SCROLL REVEAL ----------
     Add the .reveal class to anything we want to fade-in.
     Sections in this site already feel slow on their own,
     so we use a long, gentle threshold.
  */
  const reveals = document.querySelectorAll(".section-head, .album, .tour-row, .video-frame, .gp");
  reveals.forEach(el => el.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          // small stagger so siblings cascade
          setTimeout(() => e.target.classList.add("is-in"), i * 60);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.18 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("is-in"));
  }


  /* ---------- 3. SPLASH REVEAL — touch fallback ----------
     The colour reveal is driven entirely by CSS :hover on
     .artist-container. On touch devices :hover is unreliable,
     so we toggle a body-level class on tap.
  */
  const container = document.getElementById("artistContainer");
  if (container) {
    let touched = false;
    const toggle = () => {
      touched = !touched;
      container.classList.toggle("is-touched", touched);
    };
    container.addEventListener("touchstart", (e) => {
      e.preventDefault();
      toggle();
    }, { passive: false });
  }


  /* ---------- 4. PLAY BUTTON STUB ----------
     Wire play buttons to a no-op for now — replace with a
     real audio player or video embed later.
  */
  document.querySelectorAll(".play, .video-play").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      btn.animate(
        [{ transform: "translate(-50%,-50%) scale(1)" },
         { transform: "translate(-50%,-50%) scale(0.92)" },
         { transform: "translate(-50%,-50%) scale(1)" }],
        { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }
      );
    });
  });

})();
