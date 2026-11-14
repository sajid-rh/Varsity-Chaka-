import { t } from "../utils/i18n.js";

/**
 * Premium Varsity Chaka Home Page
 * Includes:
 * 1. 5-Slide Responsive Banner Slider (Desktop ~400px, Tablet ~320px, Mobile ~150px)
 *    with Auto-play, Swipe, Pause on Hover, Arrows, and Dot Indicators
 * 2. Campus Trust Metrics Bar
 * 3. Why Varsity Chaka (4 Elevated Cards)
 * 4. How It Works (3-Step Connected Flow)
 * 5. Daffodil International University (DIU) Launch Tenant Spotlight
 * 6. Interactive FAQ Accordion (Single-item expansion)
 * 7. Premium Final Call to Action
 */

let sliderInterval = null;

export function renderHomePage() {
  return `
    <div class="home-page-container">

      <!-- ================================================================== -->
      <!-- 1. HERO BANNER SLIDER                                             -->
      <!-- ================================================================== -->
      <section class="hero-slider-section" id="hero-slider-section" aria-label="Campus Mobility Highlights">
        <div class="hero-slider-container">
          <div class="hero-slider-track" id="hero-slider-track">
            
            <!-- SLIDE 1: Safe University Commuting -->
            <div class="hero-slide active" data-slide-index="0">
              <div class="slide-bg slide-bg-1"></div>
              <div class="slide-overlay"></div>
              <div class="container slide-inner">
                <div class="slide-content">
                  <span class="slide-badge">
                    <span class="badge-dot"></span>
                    ${t("slide1_badge")}
                  </span>
                  <h1 class="slide-title">
                    ${t("slide1_title")}
                  </h1>
                  <p class="slide-desc">
                    ${t("slide1_desc")}
                  </p>
                  <div class="slide-actions">
                    <a href="#/register" class="btn btn-primary btn-sm slide-btn-primary">
                      <span>${t("slide1_cta1")}</span>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </a>
                    <a href="#/safety" class="btn btn-outline btn-sm slide-btn-outline">
                      ${t("slide1_cta2")}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- SLIDE 2: Student Motorcycle Ride-Sharing -->
            <div class="hero-slide" data-slide-index="1">
              <div class="slide-bg slide-bg-2"></div>
              <div class="slide-overlay"></div>
              <div class="container slide-inner">
                <div class="slide-content">
                  <span class="slide-badge badge-accent">
                    <span class="badge-dot dot-accent"></span>
                    ${t("slide2_badge")}
                  </span>
                  <h2 class="slide-title">
                    ${t("slide2_title")}
                  </h2>
                  <p class="slide-desc">
                    ${t("slide2_desc")}
                  </p>
                  <div class="slide-actions">
                    <a href="#/register" class="btn btn-primary btn-sm slide-btn-primary">
                      <span>${t("slide2_cta1")}</span>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </a>
                    <a href="#/how-it-works" class="btn btn-outline btn-sm slide-btn-outline">
                      ${t("slide2_cta2")}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- SLIDE 3: Verified University Community -->
            <div class="hero-slide" data-slide-index="2">
              <div class="slide-bg slide-bg-3"></div>
              <div class="slide-overlay"></div>
              <div class="container slide-inner">
                <div class="slide-content">
                  <span class="slide-badge">
                    <span class="badge-dot"></span>
                    ${t("slide3_badge")}
                  </span>
                  <h2 class="slide-title">
                    ${t("slide3_title")}
                  </h2>
                  <p class="slide-desc">
                    ${t("slide3_desc")}
                  </p>
                  <div class="slide-actions">
                    <a href="#/universities" class="btn btn-primary btn-sm slide-btn-primary">
                      <span>${t("slide3_cta1")}</span>
                    </a>
                    <a href="#/register" class="btn btn-outline btn-sm slide-btn-outline">
                      ${t("slide3_cta2")}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- SLIDE 4: Affordable Shared Travel -->
            <div class="hero-slide" data-slide-index="3">
              <div class="slide-bg slide-bg-4"></div>
              <div class="slide-overlay"></div>
              <div class="container slide-inner">
                <div class="slide-content">
                  <span class="slide-badge badge-accent">
                    <span class="badge-dot dot-accent"></span>
                    ${t("slide4_badge")}
                  </span>
                  <h2 class="slide-title">
                    ${t("slide4_title")}
                  </h2>
                  <p class="slide-desc">
                    ${t("slide4_desc")}
                  </p>
                  <div class="slide-actions">
                    <a href="#/how-it-works" class="btn btn-primary btn-sm slide-btn-primary">
                      <span>${t("slide4_cta1")}</span>
                    </a>
                    <a href="#/register" class="btn btn-outline btn-sm slide-btn-outline">
                      ${t("slide4_cta2")}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- SLIDE 5: Smart Campus Mobility -->
            <div class="hero-slide" data-slide-index="4">
              <div class="slide-bg slide-bg-5"></div>
              <div class="slide-overlay"></div>
              <div class="container slide-inner">
                <div class="slide-content">
                  <span class="slide-badge">
                    <span class="badge-dot"></span>
                    ${t("slide5_badge")}
                  </span>
                  <h2 class="slide-title">
                    ${t("slide5_title")}
                  </h2>
                  <p class="slide-desc">
                    ${t("slide5_desc")}
                  </p>
                  <div class="slide-actions">
                    <a href="#/register" class="btn btn-primary btn-sm slide-btn-primary">
                      <span>${t("slide5_cta1")}</span>
                    </a>
                    <a href="#/universities" class="btn btn-outline btn-sm slide-btn-outline">
                      ${t("slide5_cta2")}
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- Slider Arrow Controls -->
          <button class="slider-nav-arrow slider-arrow-prev" id="slider-arrow-prev" aria-label="Previous Slide">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
          <button class="slider-nav-arrow slider-arrow-next" id="slider-arrow-next" aria-label="Next Slide">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>

          <!-- Slider Indicators -->
          <div class="slider-dots" id="slider-dots-container" role="tablist">
            <button class="slider-dot active" data-index="0" aria-label="Slide 1"></button>
            <button class="slider-dot" data-index="1" aria-label="Slide 2"></button>
            <button class="slider-dot" data-index="2" aria-label="Slide 3"></button>
            <button class="slider-dot" data-index="3" aria-label="Slide 4"></button>
            <button class="slider-dot" data-index="4" aria-label="Slide 5"></button>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 2. TRUST METRICS STRIP                                             -->
      <!-- ================================================================== -->
      <section class="trust-metrics-section">
        <div class="container">
          <div class="trust-metrics-grid">
            <div class="metric-item">
              <div class="metric-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                </svg>
              </div>
              <div class="metric-text-group">
                <div class="metric-value">${t("metric_campuses")}</div>
                <div class="metric-label">${t("metric_campuses_sub")}</div>
              </div>
            </div>

            <div class="metric-divider"></div>

            <div class="metric-item">
              <div class="metric-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <div class="metric-text-group">
                <div class="metric-value" style="color: var(--primary);">${t("metric_ratio")}</div>
                <div class="metric-label">${t("metric_ratio_sub")}</div>
              </div>
            </div>

            <div class="metric-divider"></div>

            <div class="metric-item">
              <div class="metric-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23"></line>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
              </div>
              <div class="metric-text-group">
                <div class="metric-value" style="color: var(--accent);">${t("metric_savings")}</div>
                <div class="metric-label">${t("metric_savings_sub")}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 3. WHY VARSITY CHAKA                                               -->
      <!-- ================================================================== -->
      <section class="section why-section" id="why-varsity-chaka">
        <div class="container">
          <div class="section-header-center">
            <span class="badge badge-primary">${t("why_badge")}</span>
            <h2 class="section-title">${t("why_title")}</h2>
            <p class="section-subtitle">${t("why_subtitle")}</p>
          </div>

          <div class="grid grid-4 why-cards-grid">
            <!-- Card 1 -->
            <div class="card premium-feature-card">
              <div class="card-icon feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="1" x2="12" y2="23"></line>
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
              </div>
              <h3 class="card-title">${t("why_card1_title")}</h3>
              <p class="card-desc">${t("why_card1_desc")}</p>
            </div>

            <!-- Card 2 -->
            <div class="card premium-feature-card">
              <div class="card-icon feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  <polyline points="9 12 11 14 15 10"></polyline>
                </svg>
              </div>
              <h3 class="card-title">${t("why_card2_title")}</h3>
              <p class="card-desc">${t("why_card2_desc")}</p>
            </div>

            <!-- Card 3 -->
            <div class="card premium-feature-card">
              <div class="card-icon feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <h3 class="card-title">${t("why_card3_title")}</h3>
              <p class="card-desc">${t("why_card3_desc")}</p>
            </div>

            <!-- Card 4 -->
            <div class="card premium-feature-card">
              <div class="card-icon feature-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
                </svg>
              </div>
              <h3 class="card-title">${t("why_card4_title")}</h3>
              <p class="card-desc">${t("why_card4_desc")}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 4. HOW IT WORKS (3-STEP CONNECTED FLOW)                            -->
      <!-- ================================================================== -->
      <section class="section section-muted how-section" id="how-it-works">
        <div class="container">
          <div class="section-header-center">
            <span class="badge badge-accent">${t("how_badge")}</span>
            <h2 class="section-title">${t("how_title")}</h2>
            <p class="section-subtitle">${t("how_subtitle")}</p>
          </div>

          <div class="how-flow-grid">
            <!-- Step 1 -->
            <div class="step-card premium-step-card">
              <div class="step-card-header">
                <span class="step-badge">${t("how_step1_num")}</span>
                <div class="step-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <polyline points="16 11 18 13 22 9"></polyline>
                  </svg>
                </div>
              </div>
              <h3 class="step-title">${t("how_step1_title")}</h3>
              <p class="step-desc">${t("how_step1_desc")}</p>
            </div>

            <!-- Step 2 -->
            <div class="step-card premium-step-card">
              <div class="step-card-header">
                <span class="step-badge">${t("how_step2_num")}</span>
                <div class="step-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </div>
              </div>
              <h3 class="step-title">${t("how_step2_title")}</h3>
              <p class="step-desc">${t("how_step2_desc")}</p>
            </div>

            <!-- Step 3 -->
            <div class="step-card premium-step-card">
              <div class="step-card-header">
                <span class="step-badge">${t("how_step3_num")}</span>
                <div class="step-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                </div>
              </div>
              <h3 class="step-title">${t("how_step3_title")}</h3>
              <p class="step-desc">${t("how_step3_desc")}</p>
            </div>
          </div>

          <div class="how-cta-wrap">
            <a href="#/how-it-works" class="btn btn-outline how-cta-link">
              ${t("how_cta_btn")}
            </a>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 5. LAUNCH TENANT SPOTLIGHT (DIU)                                   -->
      <!-- ================================================================== -->
      <section class="section tenant-spotlight-section" id="universities">
        <div class="container">
          <div class="tenant-banner-card">
            <div class="tenant-banner-content">
              <div class="tenant-badge-row">
                <span class="badge tenant-launch-badge">
                  <span class="badge-dot"></span>
                  ${t("diu_badge")}
                </span>
                <span class="tenant-corridor-tag">Ashulia &bull; Dhanmondi &bull; Mirpur</span>
              </div>
              <h2 class="tenant-banner-title">${t("diu_title")}</h2>
              <p class="tenant-banner-desc">
                ${t("diu_desc")}
              </p>
              <div class="tenant-banner-actions">
                <a href="#/universities" class="btn btn-primary tenant-btn-main">
                  <span>${t("diu_btn_routes")}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </a>
                <a href="#/universities#request" class="btn btn-outline tenant-btn-alt">
                  ${t("diu_btn_request")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 6. FAQ SECTION (SINGLE ITEM ACCORDION)                             -->
      <!-- ================================================================== -->
      <section class="section section-muted faq-section" id="faq">
        <div class="container">
          <div class="section-header-center">
            <span class="badge badge-primary">${t("faq_badge")}</span>
            <h2 class="section-title">${t("faq_title")}</h2>
            <p class="section-subtitle">${t("faq_subtitle")}</p>
          </div>

          <div class="accordion home-faq-accordion" id="home-faq-accordion">
            <!-- Item 1 -->
            <div class="accordion-item active" data-faq-index="1">
              <button class="accordion-header" aria-expanded="true">
                <span class="faq-question">${t("faq_q1")}</span>
                <span class="accordion-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div class="accordion-body">
                <p>${t("faq_a1")}</p>
              </div>
            </div>

            <!-- Item 2 -->
            <div class="accordion-item" data-faq-index="2">
              <button class="accordion-header" aria-expanded="false">
                <span class="faq-question">${t("faq_q2")}</span>
                <span class="accordion-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div class="accordion-body">
                <p>${t("faq_a2")}</p>
              </div>
            </div>

            <!-- Item 3 -->
            <div class="accordion-item" data-faq-index="3">
              <button class="accordion-header" aria-expanded="false">
                <span class="faq-question">${t("faq_q3")}</span>
                <span class="accordion-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div class="accordion-body">
                <p>${t("faq_a3")}</p>
              </div>
            </div>
          </div>

          <div class="faq-footer-wrap">
            <a href="#/faq" class="btn btn-outline faq-all-btn">
              ${t("faq_all_btn")}
            </a>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 7. FINAL CALL TO ACTION                                            -->
      <!-- ================================================================== -->
      <section class="section final-cta-section text-center">
        <div class="container final-cta-container">
          <div class="final-cta-card">
            <span class="badge badge-accent final-cta-badge">${t("cta_badge")}</span>
            <h2 class="final-cta-title">${t("cta_title")}</h2>
            <p class="final-cta-desc">
              ${t("cta_subtitle")}
            </p>
            <div class="final-cta-actions">
              <a href="#/register" class="btn btn-primary btn-lg cta-btn-register">
                <span>${t("cta_btn_register")}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </a>
              <a href="#/safety" class="btn btn-outline btn-lg cta-btn-safety">
                ${t("cta_btn_safety")}
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  `;
}

/**
 * Initializes interactive events for Home Page:
 * - Multi-slide Banner Carousel with Auto-play (1.8s), Manual Controls, Touch Swipe, and Pause on Hover
 * - Single-item Expanding FAQ Accordion
 */
export function initHomePageEvents() {
  initSlider();
  initHomeFaqAccordion();
}

function initSlider() {
  if (sliderInterval) {
    clearInterval(sliderInterval);
    sliderInterval = null;
  }

  const track = document.getElementById("hero-slider-track");
  const slides = document.querySelectorAll(".hero-slide");
  const dots = document.querySelectorAll(".slider-dot");
  const prevBtn = document.getElementById("slider-arrow-prev");
  const nextBtn = document.getElementById("slider-arrow-next");
  const sliderSection = document.getElementById("hero-slider-section");

  if (!track || slides.length === 0) return;

  let currentIndex = 0;
  const totalSlides = slides.length;
  const slideDuration = 4500; // 4.5 seconds auto-slide (smooth readability)

  function goToSlide(index) {
    currentIndex = (index + totalSlides) % totalSlides;

    slides.forEach((slide, idx) => {
      if (idx === currentIndex) {
        slide.classList.add("active");
      } else {
        slide.classList.remove("active");
      }
    });

    dots.forEach((dot, idx) => {
      if (idx === currentIndex) {
        dot.classList.add("active");
      } else {
        dot.classList.remove("active");
      }
    });
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  function startAutoplay() {
    if (sliderInterval) clearInterval(sliderInterval);
    sliderInterval = setInterval(nextSlide, slideDuration);
  }

  function stopAutoplay() {
    if (sliderInterval) {
      clearInterval(sliderInterval);
      sliderInterval = null;
    }
  }

  // Next / Prev button events
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      nextSlide();
      startAutoplay(); // Reset timer after manual interaction
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      prevSlide();
      startAutoplay();
    });
  }

  // Dot Indicator clicks
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = parseInt(dot.getAttribute("data-index"), 10);
      if (!isNaN(idx)) {
        goToSlide(idx);
        startAutoplay();
      }
    });
  });

  // Pause on hover
  if (sliderSection) {
    sliderSection.addEventListener("mouseenter", stopAutoplay);
    sliderSection.addEventListener("mouseleave", startAutoplay);
  }

  // Touch / Mobile Swipe Support
  let touchStartX = 0;
  let touchEndX = 0;

  track.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
      stopAutoplay();
    },
    { passive: true }
  );

  track.addEventListener(
    "touchend",
    (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const swipeDistance = touchEndX - touchStartX;
      if (swipeDistance > 40) {
        // Swiped right -> go to previous
        prevSlide();
      } else if (swipeDistance < -40) {
        // Swiped left -> go to next
        nextSlide();
      }
      startAutoplay();
    },
    { passive: true }
  );

  // Start initial autoplay
  startAutoplay();
}

function initHomeFaqAccordion() {
  const accordion = document.getElementById("home-faq-accordion");
  if (!accordion) return;

  const items = accordion.querySelectorAll(".accordion-item");

  items.forEach((item) => {
    const header = item.querySelector(".accordion-header");
    if (!header) return;

    header.addEventListener("click", () => {
      const isCurrentlyActive = item.classList.contains("active");

      // Close all other items (single-item accordion behavior)
      items.forEach((otherItem) => {
        otherItem.classList.remove("active");
        const btn = otherItem.querySelector(".accordion-header");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });

      // Toggle current item
      if (!isCurrentlyActive) {
        item.classList.add("active");
        header.setAttribute("aria-expanded", "true");
      }
    });
  });
}
