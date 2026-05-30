/* =====================================================
   MAISON · Fashion Portfolio — interactions
   - Brush reveal hover on hero portrait
   - Scroll reveal observer
   - Creations slider (buttons + drag/swipe)
   - Graceful image fallbacks
===================================================== */

(() => {

  /* ---------- 0. IMAGE FALLBACKS --------------------
     If a placeholder image fails to load, swap in a
     monochrome SVG so the layout still reads as polished.
  ----------------------------------------------------- */
  const placeholderSVG = (label = "MAISON") => {
    const svg = `
      <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 800'>
        <defs>
          <linearGradient id='g' x1='0' x2='0' y1='0' y2='1'>
            <stop offset='0' stop-color='#2a2622'/>
            <stop offset='1' stop-color='#0d0c0b'/>
          </linearGradient>
          <pattern id='dots' width='14' height='14' patternUnits='userSpaceOnUse'>
            <circle cx='1' cy='1' r='1' fill='rgba(255,255,255,0.06)'/>
          </pattern>
        </defs>
        <rect width='600' height='800' fill='url(#g)'/>
        <rect width='600' height='800' fill='url(#dots)'/>
        <text x='50%' y='50%' fill='rgba(255,255,255,0.35)'
              font-family='Georgia, serif' font-style='italic' font-size='28'
              text-anchor='middle' dominant-baseline='middle'>${label}</text>
      </svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  };

  document.querySelectorAll("img").forEach(img => {
    img.addEventListener("error", () => {
      const label = (img.alt || "image").toUpperCase().slice(0, 24);
      img.src = placeholderSVG(label);
      img.classList.add("is-placeholder");
    }, { once: true });
  });


  /* ---------- 1. HERO BRUSH REVEAL --------------------
     Stack two images. The color version is masked by a
     soft radial gradient that follows the cursor.
     The mask itself is the "brush" — feathered alpha so
     it reads as paint, not a hard spotlight.
  ----------------------------------------------------- */
  const hero      = document.getElementById("heroImage");
  const colorImg  = hero ? hero.querySelector(".hero-color") : null;

  if (hero && colorImg) {
    // Soft brush radius. We use a feathered radial-gradient
    // so the edge fades — feels like paint, not a circle.
    const BRUSH_RADIUS = 170;

    // Smooth the cursor with a bit of easing for that
    // "premium" feel. We lerp the visual position toward
    // the real cursor every frame.
    let targetX = 0, targetY = 0;
    let curX = 0, curY = 0;
    let active = false;
    let rafId = null;

    const setMask = (x, y, intensity = 1) => {
      const r = BRUSH_RADIUS * intensity;
      const mask = `radial-gradient(
        circle ${r}px at ${x}px ${y}px,
        rgba(255,255,255,1) 18%,
        rgba(255,255,255,0.85) 38%,
        rgba(255,255,255,0.45) 60%,
        rgba(255,255,255,0)    82%
      )`;
      colorImg.style.webkitMaskImage = mask;
      colorImg.style.maskImage       = mask;
    };

    const tick = () => {
      // ease toward cursor
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;

      if (active) {
        setMask(curX, curY, 1);
        rafId = requestAnimationFrame(tick);
      } else {
        // animate radius down, then stop
        const dx = targetX - curX, dy = targetY - curY;
        if (Math.abs(dx) + Math.abs(dy) > 0.5) {
          setMask(curX, curY, 1);
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
        }
      }
    };

    const start = () => {
      active = true;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    hero.addEventListener("mouseenter", (e) => {
      const rect = hero.getBoundingClientRect();
      targetX = curX = e.clientX - rect.left;
      targetY = curY = e.clientY - rect.top;
      start();
    });

    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      if (!active) start();
    });

    hero.addEventListener("mouseleave", () => {
      active = false;
      // collapse the mask gracefully
      const mask = `radial-gradient(circle 0px at 50% 50%, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%)`;
      colorImg.style.transition = "-webkit-mask-image .5s ease, mask-image .5s ease";
      colorImg.style.webkitMaskImage = mask;
      colorImg.style.maskImage       = mask;
      // restore the snappier transition next time
      setTimeout(() => {
        colorImg.style.transition = "";
      }, 520);
    });

    // Touch fallback: tap to reveal at touch point
    hero.addEventListener("touchstart", (e) => {
      const t = e.touches[0]; if (!t) return;
      const rect = hero.getBoundingClientRect();
      targetX = curX = t.clientX - rect.left;
      targetY = curY = t.clientY - rect.top;
      start();
    }, { passive: true });

    hero.addEventListener("touchmove", (e) => {
      const t = e.touches[0]; if (!t) return;
      const rect = hero.getBoundingClientRect();
      targetX = t.clientX - rect.left;
      targetY = t.clientY - rect.top;
    }, { passive: true });

    hero.addEventListener("touchend", () => {
      hero.dispatchEvent(new Event("mouseleave"));
    });
  }


  /* ---------- 2. SCROLL REVEAL --------------------
     Light IntersectionObserver, no library.
  ----------------------------------------------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("is-in"));
  }


  /* ---------- 3. CREATIONS SLIDER --------------------
     - prev/next buttons
     - drag to swipe (mouse + touch)
     - snaps by slide width + gap
  ----------------------------------------------- */
  const sliderRoot = document.getElementById("slider");
  const track      = document.getElementById("sliderTrack");
  const prevBtn    = document.getElementById("slidePrev");
  const nextBtn    = document.getElementById("slideNext");

  if (sliderRoot && track) {
    let index = 0;

    const getStep = () => {
      const slide = track.querySelector(".slide");
      if (!slide) return 0;
      const styles = getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || 0);
      return slide.getBoundingClientRect().width + gap;
    };

    const visibleCount = () => {
      const w = sliderRoot.getBoundingClientRect().width;
      const step = getStep();
      return Math.max(1, Math.round(w / step));
    };

    const maxIndex = () => {
      return Math.max(0, track.children.length - visibleCount());
    };

    const update = () => {
      const x = -index * getStep();
      track.style.transform = `translate3d(${x}px, 0, 0)`;
    };

    const go = (delta) => {
      index = Math.max(0, Math.min(maxIndex(), index + delta));
      update();
    };

    nextBtn && nextBtn.addEventListener("click", () => go(1));
    prevBtn && prevBtn.addEventListener("click", () => go(-1));

    // drag / swipe
    let dragging = false, startX = 0, startIndex = 0;
    const onDown = (clientX) => {
      dragging = true;
      startX = clientX;
      startIndex = index;
      track.style.transition = "none";
    };
    const onMove = (clientX) => {
      if (!dragging) return;
      const dx = clientX - startX;
      const x = -startIndex * getStep() + dx;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
    };
    const onUp = (clientX) => {
      if (!dragging) return;
      dragging = false;
      track.style.transition = "";
      const dx = clientX - startX;
      const step = getStep();
      const moved = Math.round(-dx / step);
      index = Math.max(0, Math.min(maxIndex(), startIndex + moved));
      update();
    };

    sliderRoot.addEventListener("mousedown",   (e) => { onDown(e.clientX); });
    window.addEventListener     ("mousemove",  (e) => { onMove(e.clientX); });
    window.addEventListener     ("mouseup",    (e) => { onUp(e.clientX); });

    sliderRoot.addEventListener("touchstart",  (e) => { onDown(e.touches[0].clientX); }, { passive: true });
    sliderRoot.addEventListener("touchmove",   (e) => { onMove(e.touches[0].clientX); }, { passive: true });
    sliderRoot.addEventListener("touchend",    (e) => { onUp((e.changedTouches[0]||{}).clientX || startX); });

    // keyboard
    sliderRoot.tabIndex = 0;
    sliderRoot.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft")  go(-1);
    });

    window.addEventListener("resize", () => { index = Math.min(index, maxIndex()); update(); });
    update();
  }
})();
