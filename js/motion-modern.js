/* =====================================================================
   Modern Motion Choreography (GSAP + ScrollTrigger)
   Smooth scroll progress, parallax depth, staggered reveals, pointer glow
   Strictly respects prefers-reduced-motion and never leaves content hidden.
   ===================================================================== */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Frosted sticky header state on scroll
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

  // 2. Bold & highlight active page in top navigation menu
  var currentPath = (window.location.pathname || "").split("/").pop().toLowerCase();
  if (!currentPath || currentPath === "/") {
    currentPath = "index.html";
  }
  var currentSlug = currentPath.replace(/\.html$/, "");

  var navLinks = document.querySelectorAll(".header-style-one .main-menu .navigation a[href]");
  navLinks.forEach(function (link) {
    var href = (link.getAttribute("href") || "").split("?")[0].split("#")[0].toLowerCase();
    if (!href || href === "#" || href.indexOf("http") === 0) return;
    var linkSlug = href.split("/").pop().replace(/\.html$/, "");
    if (linkSlug === currentSlug) {
      link.classList.add("is-active");
      var li = link.closest("li");
      if (li) li.classList.add("current");
      var parentDropdown = link.closest("li.dropdown");
      if (parentDropdown) parentDropdown.classList.add("current");
    }
  });

  var contactBtn = document.querySelector(".header-style-one .header-contact-btn");
  if (contactBtn && currentSlug === "contact") {
    contactBtn.classList.add("is-active");
  }

  if (prefersReducedMotion || typeof window.gsap === "undefined") {
    return;
  }

  var gsap = window.gsap;
  var hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasST) {
    gsap.registerPlugin(window.ScrollTrigger);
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

  // 7. Expertise Across All Industries compact auto-moving carousel
  function initIndustriesSlider() {
    var el = document.querySelector(".industries-slider");
    if (!el || typeof window.Swiper === "undefined") return;
    var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    new window.Swiper(el, {
      speed: 750,
      loop: true,
      watchOverflow: true,
      autoplay: prefersReduced ? false : {
        delay: 2400,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      navigation: {
        nextEl: ".industries-nav-next",
        prevEl: ".industries-nav-prev"
      },
      pagination: {
        el: ".industries-pagination",
        clickable: true
      },
      breakpoints: {
        0: {
          slidesPerView: 1.25,
          slidesPerGroup: 1,
          spaceBetween: 12
        },
        576: {
          slidesPerView: 2,
          slidesPerGroup: 1,
          spaceBetween: 14
        },
        768: {
          slidesPerView: 3,
          slidesPerGroup: 1,
          spaceBetween: 14
        },
        992: {
          slidesPerView: 4,
          slidesPerGroup: 1,
          spaceBetween: 14
        },
        1200: {
          slidesPerView: 5,
          slidesPerGroup: 1,
          spaceBetween: 14
        }
      }
    });
  }

  if (document.readyState === "complete") {
    initIndustriesSlider();
    initReveals();
  } else {
    window.addEventListener("load", function () {
      initIndustriesSlider();
      setTimeout(initReveals, 180);
    });
  }
})();
