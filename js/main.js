/**
 * LOBO CEILING & INTERIORS — Main Interactive Script
 * --------------------------------------------------
 * Handles:
 *  1. Centralized configuration hydration (from window.LOBO_CONFIG)
 *  2. First-visit architectural intro animation (with session persistence & reduced-motion support)
 *  3. Sticky/solid navbar transition, active scrollspy, & animated mobile drawer
 *  4. Scroll-triggered reveal animations via IntersectionObserver
 *  5. Service specification modal & quick-quote integration
 *  6. Project gallery category filtering & accessible Lightbox with keyboard navigation
 *  7. WhatsApp enquiry form validation & prefilled message launch
 */
(function () {
  "use strict";

  const CONFIG = window.LOBO_CONFIG || {
    brand: {
      shortName: "LOBO",
      fullName: "LOBO CEILING & INTERIORS",
      tagline: "Crafting Beautiful Spaces.",
      description: ""
    },
    contact: {
      whatsappNumber: "918970215904",
      whatsappDisplay: "+91 89702 15904",
      phoneDisplay: "+91 94491 71943",
      phoneHref: "+919449171943",
      email: "loboelectricals@gmail.com",
      locationTitle: "Design Studio & Showroom",
      locationAddress: "Hegde Enclave, Ground Floor, Polali Dwara, BC Road, Mangalore-574211, Karnataka",
      hours: "Mon – Sat: 9:30 AM – 7:00 PM"
    },
    social: {
      instagram: "https://instagram.com",
      facebook: "https://facebook.com"
    },
    intro: {
      enabled: true,
      playOncePerSession: true
    }
  };

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Hydrate Centralized Config
     ------------------------------------------------------------------------ */
  function getNestedValue(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
  }

  function hydrateConfig() {
    document.querySelectorAll("[data-config]").forEach((el) => {
      const value = getNestedValue(CONFIG, el.dataset.config);
      if (value) el.textContent = value;
    });

    const cleanWa = String(CONFIG.contact.whatsappNumber || "").replace(/\D/g, "");
    const phoneHref = "tel:" + (CONFIG.contact.phoneHref || CONFIG.contact.phoneDisplay).replace(/\s+/g, "");

    document.querySelectorAll("[data-config-phone]").forEach((el) => {
      el.href = phoneHref;
      el.textContent = CONFIG.contact.phoneDisplay;
    });

    const phoneCard = document.querySelector("[data-config-phone-card]");
    if (phoneCard) {
      phoneCard.href = phoneHref;
    }

    const waCard = document.querySelector("[data-config-whatsapp-card]");
    const quickMsg = encodeURIComponent(
      `Hello ${CONFIG.brand.fullName}, I would like to enquire about ceiling design and installation.`
    );
    const waHref = cleanWa ? `https://wa.me/${cleanWa}?text=${quickMsg}` : "#";
    if (waCard && cleanWa) {
      waCard.href = waHref;
    }

    document.querySelectorAll("[data-config-whatsapp]").forEach((el) => {
      if (cleanWa) el.href = waHref;
      if (CONFIG.contact.whatsappDisplay) {
        el.textContent = CONFIG.contact.whatsappDisplay;
      }
    });

    document.querySelectorAll("[data-config-email]").forEach((el) => {
      el.href = `mailto:${CONFIG.contact.email}`;
      el.textContent = CONFIG.contact.email;
    });

    const emailCard = document.querySelector("[data-config-email-card]");
    if (emailCard && CONFIG.contact.email) {
      emailCard.href = `mailto:${CONFIG.contact.email}`;
    }

    document.querySelectorAll("[data-config-social]").forEach((el) => {
      const key = el.dataset.configSocial;
      if (CONFIG.social && CONFIG.social[key]) {
        el.href = CONFIG.social[key];
      }
    });

    const yearEl = document.getElementById("copyright-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ------------------------------------------------------------------------
     2. First-Visit Intro Animation (~2.4s, never replays on section navigation)
     ------------------------------------------------------------------------ */
  function initIntro() {
    const overlay = document.getElementById("intro-overlay");
    const root = document.documentElement;
    const markHeroReady = () => document.body.classList.add("hero-ready");

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem("lobo_intro_seen") === "1";
    } catch (e) {
      alreadySeen = false;
    }

    const shouldSkip =
      !overlay ||
      !CONFIG.intro?.enabled ||
      prefersReducedMotion ||
      (CONFIG.intro?.playOncePerSession && alreadySeen) ||
      root.classList.contains("intro-skipped");

    if (shouldSkip) {
      if (overlay) overlay.remove();
      root.classList.remove("intro-active");
      root.classList.add("intro-skipped");
      requestAnimationFrame(markHeroReady);
      return;
    }

    try {
      sessionStorage.setItem("lobo_intro_seen", "1");
    } catch (e) {
      // Ignore storage failures in restricted contexts
    }

    // Hold ~2.25s for logo, gold line, and subtitle reveal, then fade smoothly
    window.setTimeout(() => {
      overlay.classList.add("is-leaving");
      markHeroReady();

      window.setTimeout(() => {
        overlay.remove();
        root.classList.remove("intro-active");
      }, 700);
    }, 2250);
  }

  /* ------------------------------------------------------------------------
     3. Navigation Scroll State, Active Section & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.getElementById("site-header");
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
    const sections = Array.from(document.querySelectorAll("main section[id]"));

    const updateHeaderScroll = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 40);
    };

    window.addEventListener("scroll", updateHeaderScroll, { passive: true });
    updateHeaderScroll();

    // Active section indicator via IntersectionObserver
    if ("IntersectionObserver" in window && sections.length && navLinks.length) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              navLinks.forEach((link) => {
                const href = link.getAttribute("href");
                link.classList.toggle("active", href === `#${id}`);
              });
            }
          });
        },
        { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
      );
      sections.forEach((sec) => sectionObserver.observe(sec));
    }

    // Mobile drawer open / close
    const setDrawerState = (open) => {
      if (!drawer || !toggleBtn) return;
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      toggleBtn.classList.toggle("is-open", open);
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      document.body.classList.toggle("drawer-open", open);
    };

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        const isOpen = drawer.classList.contains("is-open");
        setDrawerState(!isOpen);
      });

      drawer.querySelectorAll("[data-close-drawer], [data-drawer-link]").forEach((el) => {
        el.addEventListener("click", () => setDrawerState(false));
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
          setDrawerState(false);
          toggleBtn.focus();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Scroll-Triggered Reveal Animations
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const items = Array.from(document.querySelectorAll(".reveal-up"));
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Service Detail Modal & Quick Quote Pre-Selection
     ------------------------------------------------------------------------ */
  const SERVICE_DETAILS = {
    "pvc-fiber": {
      kicker: "01 — PVC FIBER CEILING",
      title: "PVC Fiber Ceiling Systems",
      formValue: "PVC Fiber Ceiling",
      filterKey: "fiber",
      img: "assets/images/service-pvc-fiber.jpg",
      alt: "Grooved interlocking PVC fiber ceiling panels in dark walnut, golden teak, and rosewood",
      desc: "High-density interlocking PVC & fiber ceiling planks delivering rich timber, fluted, matte, or marble finishes with zero dampness, zero termites, and rapid dust-free installation.",
      points: [
        "Wood-Grain Grooved Panels: Dark Walnut, Golden Teak & Deep Rosewood",
        "Fluted & Multi-Groove Profiles: Architectural slat & V-groove detailing",
        "Solid & Decorative Range: Matte White, Ivory, Marble & Metallic trim planks",
        "Heavy-Duty Specs: 10\" & 12\" panel widths, 8mm–10mm hollow multi-chamber build",
        "100% waterproof, fire-retardant & termite-proof for halls, homes & corridors"
      ]
    },
    grid: {
      kicker: "02 — GRID CEILING",
      title: "Architectural Grid Ceilings",
      formValue: "Grid Ceiling",
      filterKey: "grid",
      img: "assets/images/project-st-philomena-auditorium.jpg",
      alt: "Completed 2x2 modular grid ceiling installation with wood-finish PVC perimeter border",
      desc: "Precision-aligned T-grid modular ceiling systems available in both Plane (flush exposed T-grid) and Fut (24mm / 32mm recessed black-line silhouette) profiles with effortless plenum access.",
      points: [
        "Plane Grid (15mm / 24mm flat T-grid) for bright, seamless commercial spans",
        "Fut Grid (24mm / 32mm black-line reveal groove) for crisp shadow-line depth",
        "Rapid installation & tool-free maintenance access for HVAC and wiring",
        "Seamless integration with 2x2 LED troffers, diffusers & acoustic tiles"
      ]
    }
  };

  function preselectServiceInForm(serviceName) {
    const selectEl = document.getElementById("service-required");
    if (!selectEl || !serviceName) return;
    Array.from(selectEl.options).forEach((opt) => {
      if (opt.value.toLowerCase() === serviceName.toLowerCase()) {
        selectEl.value = opt.value;
      }
    });
  }

  function initServiceModal(filterHandler) {
    const modal = document.getElementById("service-modal");
    if (!modal) return;

    const closeBtn = document.getElementById("service-modal-close");
    const imgEl = document.getElementById("service-modal-img");
    const kickerEl = document.getElementById("service-modal-kicker");
    const titleEl = document.getElementById("service-modal-title");
    const descEl = document.getElementById("service-modal-desc");
    const pointsEl = document.getElementById("service-modal-points");
    const quoteBtn = document.getElementById("service-modal-quote");
    const projectsBtn = document.getElementById("service-modal-projects");

    let activeServiceKey = null;
    let lastTrigger = null;

    const openServiceModal = (key, triggerEl) => {
      const data = SERVICE_DETAILS[key];
      if (!data) return;

      activeServiceKey = key;
      lastTrigger = triggerEl || null;

      // Use live rendered card image src in case filenames were mapped
      const cardImg = triggerEl ? triggerEl.closest(".service-card")?.querySelector("img") : null;
      imgEl.src = cardImg ? cardImg.getAttribute("src") : data.img;
      imgEl.alt = data.alt;
      kickerEl.textContent = data.kicker;
      titleEl.textContent = data.title;
      descEl.textContent = data.desc;
      pointsEl.innerHTML = data.points.map((pt) => `<li>${pt}</li>`).join("");

      modal.hidden = false;
      requestAnimationFrame(() => modal.classList.add("is-open"));
      document.body.classList.add("modal-open");
      closeBtn.focus();
    };

    const closeServiceModal = () => {
      modal.classList.remove("is-open");
      document.body.classList.remove("modal-open");
      window.setTimeout(() => {
        modal.hidden = true;
      }, 280);
      if (lastTrigger) lastTrigger.focus();
    };

    document.querySelectorAll("[data-service-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openServiceModal(btn.dataset.serviceModal, btn);
      });
    });

    closeBtn.addEventListener("click", closeServiceModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeServiceModal();
    });

    quoteBtn.addEventListener("click", () => {
      const data = SERVICE_DETAILS[activeServiceKey];
      closeServiceModal();
      if (data) preselectServiceInForm(data.formValue);
    });

    projectsBtn.addEventListener("click", () => {
      const data = SERVICE_DETAILS[activeServiceKey];
      closeServiceModal();
      if (data && typeof filterHandler === "function") {
        filterHandler(data.filterKey);
      }
      document.getElementById("projects")?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closeServiceModal();
      }
    });

    // Also handle footer service quote links
    document.querySelectorAll("[data-quote-service]").forEach((link) => {
      link.addEventListener("click", () => {
        preselectServiceInForm(link.dataset.quoteService);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Project Gallery Filtering & Lightbox
     ------------------------------------------------------------------------ */
  const PROJECT_CATALOG = [
    {
      title: "St. Philomena College Auditorium",
      category: "Grid & Fiber Ceiling • Puttur",
      desc: "Large-span 2x2 acoustic grid and fiber ceiling installation for St. Philomena Pre-University College, Puttur."
    },
    {
      title: "Vamadapadav Hall",
      category: "Grid & Fiber Ceiling • Vamadapadav",
      desc: "Full-span modular 2x2 grid and fiber ceiling system with recessed LED panel lighting and warm perimeter illumination."
    },
    {
      title: "St. Francis Xavier Church Hall",
      category: "Grid & PVC Border • Indabettu, Belthangady",
      desc: "Angled architectural view of the 2x2 modular grid and acoustic fiber ceiling framed by a sloped walnut-finish PVC perimeter border at St. Francis Xavier Church Hall, Indabettu, Belthangady."
    },
    {
      title: "St. Francis Xavier Hall — Span",
      category: "Full Hall Span • Indabettu, Belthangady",
      desc: "Full symmetric hall perspective showing both dark walnut PVC perimeter soffits and the continuous 2x2 grid ceiling across St. Francis Xavier Church Hall, Indabettu, Belthangady."
    },
    {
      title: "St. Francis Xavier Hall — Grid",
      category: "2×2 Acoustic Grid • Indabettu, Belthangady",
      desc: "Overhead detail of the precision-leveled 2x2 grid and fiber tile layout with dedicated lighting cutouts at St. Francis Xavier Church Hall, Indabettu, Belthangady."
    },
    {
      title: "Plane Grid Ceiling",
      category: "Grid Ceiling • Flat T-Grid Profile",
      desc: "Clean flush exposed 15mm / 24mm flat T-grid framing seating ceiling tiles level with the runner face for bright commercial and institutional spaces."
    },
    {
      title: "Fut Grid Ceiling",
      category: "Grid & Fiber Ceiling • 24mm / 32mm Black Line",
      desc: "Recessed Fut silhouette T-grid profile featuring a crisp black-line reveal groove along every runner for refined shadow-gap geometry."
    }
  ];

  function initGalleryAndLightbox() {
    const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
    const cards = Array.from(document.querySelectorAll("#projects-grid .project-card"));

    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    const lbCategory = document.getElementById("lightbox-category");
    const lbCounter = document.getElementById("lightbox-counter");
    const lbTitle = document.getElementById("lightbox-title");
    const lbDesc = document.getElementById("lightbox-desc");
    const lbClose = document.getElementById("lightbox-close");
    const lbPrev = document.getElementById("lightbox-prev");
    const lbNext = document.getElementById("lightbox-next");

    let currentVisibleIndices = cards.map((_, i) => i);
    let activeSlides = [];
    let activePos = 0;
    let lastTrigger = null;

    const applyFilter = (filter) => {
      filterButtons.forEach((btn) => {
        const isMatch = btn.dataset.filter === filter;
        btn.classList.toggle("active", isMatch);
        btn.setAttribute("aria-selected", String(isMatch));
      });

      currentVisibleIndices = [];
      cards.forEach((card, idx) => {
        const cats = (card.dataset.categories || "").split(/\s+/);
        const show = filter === "all" || cats.includes(filter);
        card.classList.toggle("is-hidden", !show);
        if (show) {
          card.classList.add("is-visible");
          currentVisibleIndices.push(idx);
        }
      });
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
    });

    // Footer filter jump links
    document.querySelectorAll("[data-filter-jump]").forEach((link) => {
      link.addEventListener("click", () => {
        applyFilter(link.dataset.filterJump);
      });
    });

    const renderLightboxSlide = (pos) => {
      if (!activeSlides.length) return;
      activePos = (pos + activeSlides.length) % activeSlides.length;
      const slide = activeSlides[activePos];

      lbImg.src = slide.src;
      lbImg.alt = slide.alt || slide.title;
      lbCategory.textContent = slide.category;
      lbTitle.textContent = slide.title;
      lbDesc.textContent = slide.desc;
      lbCounter.textContent = `${activePos + 1} / ${activeSlides.length}`;
    };

    const openLightboxSlides = (slides, startPos, triggerEl) => {
      if (!slides || !slides.length) return;
      activeSlides = slides;
      lastTrigger = triggerEl || null;
      renderLightboxSlide(startPos || 0);
      lightbox.hidden = false;
      requestAnimationFrame(() => lightbox.classList.add("is-open"));
      document.body.classList.add("modal-open");
      lbClose.focus();
    };

    const openProjectLightbox = (cardIdx, triggerEl) => {
      const slides = currentVisibleIndices.map((idx) => {
        const card = cards[idx];
        const img = card.querySelector("img");
        const meta = PROJECT_CATALOG[idx] || {
          title: card.querySelector(".project-title")?.textContent || "Project",
          category: card.querySelector(".project-meta")?.textContent || "",
          desc: ""
        };
        return {
          src: img.getAttribute("src"),
          alt: img.getAttribute("alt") || meta.title,
          category: meta.category,
          title: meta.title,
          desc: meta.desc
        };
      });
      const pos = currentVisibleIndices.indexOf(cardIdx);
      openLightboxSlides(slides, pos >= 0 ? pos : 0, triggerEl);
    };

    const closeLightbox = () => {
      lightbox.classList.remove("is-open");
      document.body.classList.remove("modal-open");
      window.setTimeout(() => {
        lightbox.hidden = true;
      }, 280);
      if (lastTrigger) lastTrigger.focus();
    };

    cards.forEach((card, idx) => {
      const trigger = card.querySelector(".project-trigger");
      if (trigger) {
        trigger.addEventListener("click", () => openProjectLightbox(idx, trigger));
      }
    });

    lbClose.addEventListener("click", closeLightbox);
    lbPrev.addEventListener("click", () => renderLightboxSlide(activePos - 1));
    lbNext.addEventListener("click", () => renderLightboxSlide(activePos + 1));

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") renderLightboxSlide(activePos - 1);
      else if (e.key === "ArrowRight") renderLightboxSlide(activePos + 1);
    });

    return { applyFilter, openLightboxSlides };
  }

  /* ------------------------------------------------------------------------
     7. WhatsApp Enquiry Form Validation & Launch
     ------------------------------------------------------------------------ */
  function initEnquiryForm() {
    const form = document.getElementById("enquiry-form");
    if (!form) return;

    const nameInput = document.getElementById("customer-name");
    const phoneInput = document.getElementById("customer-phone");
    const serviceInput = document.getElementById("service-required");
    const messageInput = document.getElementById("project-message");

    const errorName = document.getElementById("error-name");
    const errorPhone = document.getElementById("error-phone");
    const errorService = document.getElementById("error-service");
    const errorMessage = document.getElementById("error-message");

    const feedback = document.getElementById("form-feedback");
    const fallbackLink = document.getElementById("whatsapp-fallback-link");

    const setFieldError = (input, errEl, message) => {
      input.classList.toggle("is-invalid", Boolean(message));
      errEl.textContent = message || "";
    };

    const clearOnInput = (input, errEl) => {
      input.addEventListener("input", () => setFieldError(input, errEl, ""));
      input.addEventListener("change", () => setFieldError(input, errEl, ""));
    };

    clearOnInput(nameInput, errorName);
    clearOnInput(phoneInput, errorPhone);
    clearOnInput(serviceInput, errorService);
    clearOnInput(messageInput, errorMessage);

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const service = serviceInput.value.trim();
      const message = messageInput.value.trim();

      let valid = true;

      if (name.length < 2) {
        setFieldError(nameInput, errorName, "Please enter your name.");
        valid = false;
      } else {
        setFieldError(nameInput, errorName, "");
      }

      const phoneDigits = phone.replace(/\D/g, "");
      if (phoneDigits.length < 7) {
        setFieldError(phoneInput, errorPhone, "Please enter a valid phone number.");
        valid = false;
      } else {
        setFieldError(phoneInput, errorPhone, "");
      }

      if (!service) {
        setFieldError(serviceInput, errorService, "Please select the required ceiling service.");
        valid = false;
      } else {
        setFieldError(serviceInput, errorService, "");
      }

      if (message.length < 5) {
        setFieldError(messageInput, errorMessage, "Please share a brief note about your project.");
        valid = false;
      } else {
        setFieldError(messageInput, errorMessage, "");
      }

      if (!valid) {
        const firstInvalid = form.querySelector(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const whatsappNumber = String(CONFIG.contact.whatsappNumber || "").replace(/\D/g, "");
      const formattedMessage = [
        `Hello ${CONFIG.brand.fullName},`,
        "",
        `I would like to request a quote for my project:`,
        `*Name:* ${name}`,
        `*Phone:* ${phone}`,
        `*Service Required:* ${service}`,
        `*Project Details:* ${message}`
      ].join("\n");

      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(formattedMessage)}`;

      fallbackLink.href = whatsappUrl;
      feedback.hidden = false;

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  }

  /* ------------------------------------------------------------------------
     Initialize Application
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    hydrateConfig();
    initIntro();
    initNavigation();
    initScrollReveals();
    const galleryApi = initGalleryAndLightbox();
    initServiceModal(galleryApi.applyFilter);
    initEnquiryForm();
  });
})();
