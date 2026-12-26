/* =====================================================================
   Modern Motion Choreography (GSAP + ScrollTrigger)
   Smooth scroll progress, parallax depth, staggered reveals, pointer glow
   Strictly respects prefers-reduced-motion and never leaves content hidden.
   ===================================================================== */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Add top gold scroll progress bar
  var progressBar = document.createElement("div");
  progressBar.className = "scroll-progress-bar";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.appendChild(progressBar);

  // 2. Frosted sticky header state on scroll
  var header = document.querySelector(".header-style-one");
  function updateHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  // 3. Fallback native scroll progress if reduced motion / no GSAP
  function updateNativeProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressBar.style.transform = "scaleX(" + pct + ")";
  }

  if (prefersReducedMotion || typeof window.gsap === "undefined") {
    if (!prefersReducedMotion) {
      window.addEventListener("scroll", updateNativeProgress, { passive: true });
      updateNativeProgress();
    }
    return;
  }

  var gsap = window.gsap;
  var hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasST) {
    gsap.registerPlugin(window.ScrollTrigger);
  }

  // Smooth scroll progress rail
  if (hasST) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.15
      }
    });
  } else {
    window.addEventListener("scroll", updateNativeProgress, { passive: true });
    updateNativeProgress();
  }

  // 4. Cursor-reactive soft gold spotlight on dark cards
  var spotlightTargets = document.querySelectorAll(
    ".home-our-service .row > .col-md-4:not(.text-center) > div, .service-block .content-box"
  );
  spotlightTargets.forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
      card.style.setProperty("--my", (e.clientY - rect.top) + "px");
    }, { passive: true });
  });

  // Helper: safe scroll-triggered stagger reveal (starts slightly offset, ends fully visible)
  function revealBatch(selector, options) {
    var els = gsap.utils.toArray(selector);
    if (!els.length || !hasST) return;
    var opts = Object.assign({
      y: 22,
      x: 0,
      scale: 1,
      duration: 0.6,
      stagger: 0.07,
      start: "top 98%"
    }, options || {});

    gsap.fromTo(
      els,
      { opacity: 1, y: opts.y, x: opts.x, scale: opts.scale },
      {
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
        duration: opts.duration,
        stagger: opts.stagger,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: els[0].closest(".row") || els[0].parentElement || els[0],
          start: opts.start,
          once: true
        }
      }
    );
  }

  // 5. Continuous parallax depth on Hero & About images
  if (hasST) {
    var heroSlides = document.querySelectorAll(".banner-section .slide-bg");
    heroSlides.forEach(function (bg) {
      gsap.to(bg, {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: ".banner-section",
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });
    });

    // Overlapping About photos subtle opposite depth drift
    var aboutImg1 = document.querySelector(".about-section-four .image1");
    var aboutImg2 = document.querySelector(".about-section-four .image2");
    if (aboutImg1 && aboutImg2) {
      gsap.fromTo(aboutImg1,
        { y: 18 },
        {
          y: -18,
          ease: "none",
          scrollTrigger: {
            trigger: ".about-section-four",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6
          }
        }
      );
      gsap.fromTo(aboutImg2,
        { y: 34 },
        {
          y: -26,
          ease: "none",
          scrollTrigger: {
            trigger: ".about-section-four",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6
          }
        }
      );
    }

    // Subtle lift on Our Services center portrait
    var ladyImg = document.querySelector(".home-our-service .col-md-4.text-center img");
    if (ladyImg) {
      gsap.fromTo(ladyImg,
        { y: 32, scale: 0.97 },
        {
          y: -10,
          scale: 1.02,
          ease: "none",
          scrollTrigger: {
            trigger: ".home-our-service",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8
          }
        }
      );
    }
  }

  // 6. Initialize choreographed reveals after DOM + fonts settle
  function initReveals() {
    // How We Connect Talent cards
    revealBatch(".feature-section .feature-block", { y: 32, stagger: 0.09, duration: 0.78 });

    // Our Services left & right feature cards
    revealBatch(".home-our-service .col-md-4:first-child > div", { x: -24, y: 16, stagger: 0.1, duration: 0.75 });
    revealBatch(".home-our-service .col-md-4:last-child > div", { x: 24, y: 16, stagger: 0.1, duration: 0.75 });

    // FAQ accordion items
    revealBatch(".faq-accordion .accordion-item", { y: 22, stagger: 0.1, duration: 0.68 });

    // Contact card gentle rise
    revealBatch(".contact-section-four .outer-box", { y: 36, scale: 0.985, duration: 0.85, stagger: 0 });

    // Mission & Vision (about.html)
    revealBatch(".choose-section .choose-block", { y: 26, stagger: 0.12, duration: 0.72 });

    // About page benefits accordion
    revealBatch(".service-section-four .acc-item", { y: 22, stagger: 0.1, duration: 0.68 });

    // Hero entrance refinement (smooth slide-up once active)
    var heroTitle = document.querySelector(".banner-section .swiper-slide-active .title, .banner-section .title");
    if (heroTitle) {
      gsap.fromTo(heroTitle,
        { y: 24 },
        { y: 0, duration: 0.8, ease: "power3.out", clearProps: "transform" }
      );
    }

    if (hasST) {
      window.ScrollTrigger.refresh();
    }
  }

  if (document.readyState === "complete") {
    initReveals();
  } else {
    window.addEventListener("load", function () {
      setTimeout(initReveals, 180);
    });
  }
})();
