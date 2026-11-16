import { t } from "../utils/i18n.js";

/**
 * Premium Varsity Chaka Home Page
 * 1. 5-Slide Responsive Banner Slider (Desktop 400px, Tablet 300px, Mobile 150px)
 *    with Auto-play (4.5s), Manual Prev/Next Controls, Touch Swipe, Pause on Hover, and Dots
 * 2. Campus Trust Strip Bar
 * 3. Platform Statistics & Capabilities Section
 * 4. "Why Varsity Chaka?" 4-Card Elevated Feature Grid
 * 5. "How It Works" Connected Visual Journey Timeline
 * 6. "Explore Campus Mobility" Split-Layout Image Section
 * 7. Smart Platform Features (6 Modern Capability Cards)
 * 8. Safety & Trust Section with Community Checklist
 * 9. Scalable University Network Showcase (DIU Pilot + Multi-Campus Architecture)
 * 10. Interactive FAQ Accordion (6 Questions & Answers)
 * 11. High-Impact Final Call to Action Banner
 */

let sliderInterval = null;

export function renderHomePage() {
  return `
    <div class="home-page-container">

      <!-- ================================================================== -->
      <!-- 1. HERO IMAGE SLIDER / CAROUSEL (RESPONSIVE 400px/300px/150px)      -->
      <!-- ================================================================== -->
      <section class="hero-slider-section" id="hero-slider-section" aria-label="Campus Mobility Highlights">
        <div class="hero-slider-container">
          <div class="hero-slider-track" id="hero-slider-track">
            
            <!-- SLIDE 1: Smart Campus Mobility -->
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
                    <a href="#/find-ride" class="btn btn-primary btn-sm slide-btn-primary">
                      <span>${t("slide1_cta1")}</span>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                    </a>
                    <a href="#/how-it-works" class="btn btn-outline btn-sm slide-btn-outline">
                      ${t("slide1_cta2")}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- SLIDE 2: Safe & Verified Student Rides -->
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
                    <a href="#/find-ride" class="btn btn-primary btn-sm slide-btn-primary">
                      <span>${t("slide2_cta1")}</span>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="9 18 15 12 9 6"></polyline>
                      </svg>
                    </a>
                    <a href="#/safety" class="btn btn-outline btn-sm slide-btn-outline">
                      ${t("slide2_cta2")}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- SLIDE 3: Share Your Commute, Share the Cost -->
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
                    <a href="#/offer-ride" class="btn btn-primary btn-sm slide-btn-primary">
                      <span>${t("slide3_cta1")}</span>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                    </a>
                    <a href="#/how-it-works" class="btn btn-outline btn-sm slide-btn-outline">
                      ${t("slide3_cta2")}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- SLIDE 4: A Better Way to Travel to Campus -->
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
                    <a href="#/universities" class="btn btn-primary btn-sm slide-btn-primary">
                      <span>${t("slide4_cta1")}</span>
                    </a>
                    <a href="#/find-ride" class="btn btn-outline btn-sm slide-btn-outline">
                      ${t("slide4_cta2")}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- SLIDE 5: Connected Students, Smarter Journeys -->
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
                    <a href="#/about" class="btn btn-outline btn-sm slide-btn-outline">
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
      <!-- 2. TRUST STRIP BAR                                                 -->
      <!-- ================================================================== -->
      <section class="trust-strip-bar">
        <div class="container">
          <div class="hero-trust-strip">
            <div class="trust-strip-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>${t("hero_trust_verified")}</span>
            </div>
            <div class="trust-strip-dot">&bull;</div>
            <div class="trust-strip-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>${t("hero_trust_uni")}</span>
            </div>
            <div class="trust-strip-dot">&bull;</div>
            <div class="trust-strip-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>${t("hero_trust_safe")}</span>
            </div>
            <div class="trust-strip-dot">&bull;</div>
            <div class="trust-strip-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>${t("hero_trust_cost")}</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 2B. PLATFORM KEY STATISTICS & CAPABILITIES                         -->
      <!-- ================================================================== -->
      <section class="stats-capability-section" aria-label="Platform Architecture Capabilities">
        <div class="container">
          <div class="stats-capability-grid">
            
            <div class="stat-cap-card">
              <div class="stat-cap-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                </svg>
              </div>
              <div class="stat-cap-details">
                <div class="stat-cap-val">${t("stat_cap1_val")}</div>
                <div class="stat-cap-sub">${t("stat_cap1_sub")}</div>
              </div>
            </div>

            <div class="stat-cap-divider"></div>

            <div class="stat-cap-card">
              <div class="stat-cap-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 14 14"></polyline>
                </svg>
              </div>
              <div class="stat-cap-details">
                <div class="stat-cap-val">${t("stat_cap2_val")}</div>
                <div class="stat-cap-sub">${t("stat_cap2_sub")}</div>
              </div>
            </div>

            <div class="stat-cap-divider"></div>

            <div class="stat-cap-card">
              <div class="stat-cap-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </div>
              <div class="stat-cap-details">
                <div class="stat-cap-val">${t("stat_cap3_val")}</div>
                <div class="stat-cap-sub">${t("stat_cap3_sub")}</div>
              </div>
            </div>

            <div class="stat-cap-divider"></div>

            <div class="stat-cap-card">
              <div class="stat-cap-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </div>
              <div class="stat-cap-details">
                <div class="stat-cap-val">${t("stat_cap4_val")}</div>
                <div class="stat-cap-sub">${t("stat_cap4_sub")}</div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 3. WHY VARSITY CHAKA / BUILT FOR SMARTER CAMPUS MOBILITY           -->
      <!-- ================================================================== -->
      <section class="section why-premium-section" id="why-varsity-chaka">
        <div class="why-bg-accent-shape why-shape-1" aria-hidden="true"></div>
        <div class="why-bg-accent-shape why-shape-2" aria-hidden="true"></div>

        <div class="container why-container">
          <div class="section-header-center why-header-block">
            <div class="why-badge-pill">
              <span class="why-badge-dot"></span>
              <span>${t("why_badge")}</span>
            </div>
            <h2 class="section-title why-main-title">${t("why_title")}</h2>
            <div class="why-header-accent-line" aria-hidden="true"></div>
            <p class="section-subtitle why-subtitle">${t("why_subtitle")}</p>
          </div>

          <div class="why-cards-grid">
            <!-- Card 1: Verified Community (Featured / Highlighted) -->
            <div class="why-feature-card why-card-highlighted">
              <div class="why-card-top-bar"></div>
              <div class="why-card-header-row">
                <div class="why-card-icon-box">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <polyline points="9 12 11 14 15 10"></polyline>
                  </svg>
                </div>
                <span class="why-card-tag-pill why-tag-primary">${t("why_tag1")}</span>
              </div>
              <div class="why-card-body">
                <h3 class="why-card-title">${t("why_card1_title")}</h3>
                <p class="why-card-desc">${t("why_card1_desc")}</p>
              </div>
              <div class="why-card-footer">
                <a href="/safety" class="why-card-action">
                  <span>${t("why_card_action")}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="why-arrow-icon">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </a>
              </div>
            </div>

            <!-- Card 2: Fair Cost Sharing -->
            <div class="why-feature-card">
              <div class="why-card-top-bar"></div>
              <div class="why-card-header-row">
                <div class="why-card-icon-box">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path>
                    <path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path>
                    <path d="M18 12a2 2 0 0 0 0 4h4v-4Z"></path>
                  </svg>
                </div>
                <span class="why-card-tag-pill">${t("why_tag2")}</span>
              </div>
              <div class="why-card-body">
                <h3 class="why-card-title">${t("why_card2_title")}</h3>
                <p class="why-card-desc">${t("why_card2_desc")}</p>
              </div>
              <div class="why-card-footer">
                <a href="/how-it-works" class="why-card-action">
                  <span>${t("why_card_action")}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="why-arrow-icon">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </a>
              </div>
            </div>

            <!-- Card 3: Safer Peer Commutes -->
            <div class="why-feature-card">
              <div class="why-card-top-bar"></div>
              <div class="why-card-header-row">
                <div class="why-card-icon-box">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="5.5" cy="17.5" r="3.5"></circle>
                    <circle cx="18.5" cy="17.5" r="3.5"></circle>
                    <path d="M15 6h-3l-3 5.5h6"></path>
                    <path d="M9 17.5V14l3.5-3.5 2 2h4"></path>
                  </svg>
                </div>
                <span class="why-card-tag-pill">${t("why_tag3")}</span>
              </div>
              <div class="why-card-body">
                <h3 class="why-card-title">${t("why_card3_title")}</h3>
                <p class="why-card-desc">${t("why_card3_desc")}</p>
              </div>
              <div class="why-card-footer">
                <a href="/safety" class="why-card-action">
                  <span>${t("why_card_action")}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="why-arrow-icon">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </a>
              </div>
            </div>

            <!-- Card 4: Smarter Campus Mobility -->
            <div class="why-feature-card">
              <div class="why-card-top-bar"></div>
              <div class="why-card-header-row">
                <div class="why-card-icon-box">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
                  </svg>
                </div>
                <span class="why-card-tag-pill">${t("why_tag4")}</span>
              </div>
              <div class="why-card-body">
                <h3 class="why-card-title">${t("why_card4_title")}</h3>
                <p class="why-card-desc">${t("why_card4_desc")}</p>
              </div>
              <div class="why-card-footer">
                <a href="/about" class="why-card-action">
                  <span>${t("why_card_action")}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="why-arrow-icon">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 4. HOW IT WORKS (3-STEP STUDENT COMMUTE JOURNEY)                   -->
      <!-- ================================================================== -->
      <section class="section journey-section" id="how-it-works">
        <div class="journey-bg-accent-shape journey-shape-1" aria-hidden="true"></div>
        <div class="journey-bg-accent-shape journey-shape-2" aria-hidden="true"></div>

        <div class="container journey-container">
          <div class="section-header-center journey-header-block">
            <h2 class="section-title journey-main-title">${t("how_journey_title")}</h2>
            <div class="journey-header-accent-line" aria-hidden="true"></div>
            <p class="section-subtitle journey-subtitle">${t("how_journey_subtitle")}</p>
          </div>

          <div class="journey-timeline-wrapper">
            <div class="journey-timeline-grid">
              
              <!-- Card 1: Community (Teal / Mint Accent) -->
              <div class="journey-step-card journey-card-step1">
                <div class="journey-card-top-bar"></div>
                <div class="journey-card-header-row">
                  <div class="journey-step-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <polyline points="16 11 18 13 22 9"></polyline>
                    </svg>
                  </div>
                </div>
                <div class="journey-card-body">
                  <h3 class="journey-step-title">${t("how_step1_journey_title")}</h3>
                  <p class="journey-step-desc">${t("how_step1_journey_desc")}</p>
                </div>
                <div class="journey-card-footer-accent"></div>
              </div>

              <!-- Card 2: Ride Search (Soft Blue Accent) -->
              <div class="journey-step-card journey-card-step2">
                <div class="journey-card-top-bar"></div>
                <div class="journey-card-header-row">
                  <div class="journey-step-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      <line x1="11" y1="8" x2="11" y2="14"></line>
                      <line x1="8" y1="11" x2="14" y2="11"></line>
                    </svg>
                  </div>
                </div>
                <div class="journey-card-body">
                  <h3 class="journey-step-title">${t("how_step2_journey_title")}</h3>
                  <p class="journey-step-desc">${t("how_step2_journey_desc")}</p>
                </div>
                <div class="journey-card-footer-accent"></div>
              </div>

              <!-- Card 3: Safe Travel (Warm Orange Accent) -->
              <div class="journey-step-card journey-card-step3">
                <div class="journey-card-top-bar"></div>
                <div class="journey-card-header-row">
                  <div class="journey-step-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                      <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                  </div>
                </div>
                <div class="journey-card-body">
                  <h3 class="journey-step-title">${t("how_step3_journey_title")}</h3>
                  <p class="journey-step-desc">${t("how_step3_journey_desc")}</p>
                </div>
                <div class="journey-card-footer-accent"></div>
              </div>

            </div>
          </div>

          <div class="journey-cta-wrap text-center">
            <a href="/how-it-works" class="journey-btn-guide">
              <span>${t("how_cta_btn").replace(/\s*→\s*$/, "")}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="journey-btn-arrow" aria-hidden="true">
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </a>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 5. CAMPUS MOBILITY IN ACTION (IMAGE GALLERY SECTION)               -->
      <!-- ================================================================== -->
      <section class="section campus-gallery-section" id="campus-gallery">
        <div class="container">
          
          <div class="gallery-header-block">
            <h2 class="gallery-heading">${t("gallery_title")}</h2>
            <div class="gallery-heading-accent-line" aria-hidden="true"></div>
            <p class="gallery-subtitle">${t("gallery_subtitle")}</p>
          </div>

          <div class="gallery-editorial-grid">
            
            <!-- Featured Large Item: Campus Road -->
            <div class="gallery-card gallery-item-featured">
              <img src="/images/gallery-campus-road.jpg" alt="Scenic wide university campus road in Bangladesh with trees and commuter motorcycle" class="gallery-image" loading="lazy" />
              <div class="gallery-card-overlay">
                <span class="gallery-caption-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  Campus Commutes • Connected Everyday
                </span>
              </div>
            </div>

            <!-- Item 2: Campus Rider with Helmet -->
            <div class="gallery-card gallery-item-standard">
              <img src="/images/gallery-campus-rider.jpg" alt="University student smiling in helmet beside commuter motorcycle" class="gallery-image" loading="lazy" />
              <div class="gallery-card-overlay">
                <span class="gallery-caption-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                  Student Riders • Safety First
                </span>
              </div>
            </div>

            <!-- Item 3: Students checking route app -->
            <div class="gallery-card gallery-item-standard">
              <img src="/images/gallery-students-connect.jpg" alt="Students checking smartphone ride map on campus" class="gallery-image" loading="lazy" />
              <div class="gallery-card-overlay">
                <span class="gallery-caption-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
                  Smart Matching • Classmate Connection
                </span>
              </div>
            </div>

            <!-- Item 4: Cost sharing commute -->
            <div class="gallery-card gallery-item-standard">
              <img src="/images/slide-costshare.jpg" alt="Students sharing motorcycle ride responsibly" class="gallery-image" loading="lazy" />
              <div class="gallery-card-overlay">
                <span class="gallery-caption-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="6" y1="12" x2="18" y2="12"></line></svg>
                  Fair Cost-Sharing • 0% Markup
                </span>
              </div>
            </div>

            <!-- Item 5: Authentic campus commute -->
            <div class="gallery-card gallery-item-standard">
              <img src="/images/auth-commute.jpg" alt="University students arriving at campus together" class="gallery-image" loading="lazy" />
              <div class="gallery-card-overlay">
                <span class="gallery-caption-badge">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  Everyday Mobility • Faster Corridors
                </span>
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 6. LIVE CAMPUS CORRIDOR PREVIEW (ROUTE & MAP SECTION)              -->
      <!-- ================================================================== -->
      <section class="section campus-routes-section" id="campus-routes">
        <div class="route-bg-shape route-shape-1" aria-hidden="true"></div>
        <div class="route-bg-shape route-shape-2" aria-hidden="true"></div>
        <div class="container">
          
          <div class="route-header-block">
            <h2 class="route-heading">${t("route_title")}</h2>
            <div class="route-heading-accent-line" aria-hidden="true"></div>
            <p class="route-subtitle">${t("route_subtitle")}</p>
          </div>

          <div class="route-showcase-grid">
            
            <!-- Map Viewport -->
            <div class="route-map-viewport">
              <div class="map-interactive-card">
                
                <!-- Map Top Bar / Corridors -->
                <div class="map-controls-bar">
                  <div class="map-controls-title">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
                    <span>${t("route_panel_title")}</span>
                  </div>
                  <div class="map-corridor-tabs">
                    <span class="map-corridor-tab active">${t("route_tab_ashulia")}</span>
                    <span class="map-corridor-tab">${t("route_tab_mirpur")}</span>
                    <span class="map-corridor-tab">${t("route_tab_uttara")}</span>
                  </div>
                </div>

                <!-- Vector Map Area -->
                <div class="map-canvas-wrap">
                  <svg class="map-vector-canvas" viewBox="0 0 680 380" preserveAspectRatio="xMidYMid meet">
                    <!-- Base Grid & Rivers -->
                    <defs>
                      <linearGradient id="routeGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#2563eb" />
                        <stop offset="50%" stop-color="#0d9488" />
                        <stop offset="100%" stop-color="#10b981" />
                      </linearGradient>
                      <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#0d9488" flood-opacity="0.45" />
                      </filter>
                    </defs>
                    
                    <!-- Map background roads & water -->
                    <rect width="680" height="380" fill="#f1f5f9" rx="14" />
                    <!-- Turag / Wetland area -->
                    <path d="M-20 220 Q 140 180 320 230 T 600 200 L 700 280 L 700 390 L -20 390 Z" fill="#e0f2fe" opacity="0.6" />
                    
                    <!-- Secondary Roads -->
                    <path d="M 40 40 L 640 40 M 40 120 L 640 120 M 40 200 L 640 200 M 40 280 L 640 280" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="4,4" />
                    <path d="M 120 20 L 120 360 M 240 20 L 240 360 M 380 20 L 380 360 M 520 20 L 520 360" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="4,4" />
                    
                    <!-- Major Arterial Highways -->
                    <path d="M 60 360 C 160 310, 220 220, 310 190 S 480 140, 580 80" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round" fill="none" />
                    <path d="M 100 40 C 200 120, 310 190, 420 260 S 560 310, 640 340" stroke="#cbd5e1" stroke-width="7" stroke-linecap="round" fill="none" />

                    <!-- Highlighted Active Commute Route (Ashulia - Mirpur Corridor) -->
                    <path class="map-active-route" d="M 90 320 C 170 290, 230 210, 310 190 S 460 135, 570 85" stroke="url(#routeGrad)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#routeGlow)" />
                    
                    <!-- Route Direction Arrows -->
                    <circle cx="210" cy="235" r="4" fill="#ffffff" stroke="#0d9488" stroke-width="2" />
                    <circle cx="395" cy="155" r="4" fill="#ffffff" stroke="#0d9488" stroke-width="2" />

                    <!-- Moving Commute Motorcycle Marker -->
                    <g class="map-commuter-marker" transform="translate(390, 150)">
                      <circle cx="0" cy="0" r="14" fill="#0d9488" opacity="0.25" class="map-pulse-halo" />
                      <circle cx="0" cy="0" r="9" fill="#0d9488" stroke="#ffffff" stroke-width="2.5" />
                      <circle cx="0" cy="0" r="3" fill="#ffffff" />
                    </g>

                    <!-- Origin Pin: Mirpur 10 -->
                    <g transform="translate(90, 320)">
                      <circle cx="0" cy="0" r="12" fill="#2563eb" opacity="0.2" />
                      <circle cx="0" cy="0" r="6" fill="#2563eb" stroke="#ffffff" stroke-width="2" />
                      <rect x="-42" y="-32" width="84" height="22" rx="6" fill="#1e293b" />
                      <text x="0" y="-18" fill="#ffffff" font-size="10" font-weight="700" text-anchor="middle" font-family="sans-serif">Mirpur 10</text>
                    </g>

                    <!-- Waypoint: Birulia / Beribadh -->
                    <g transform="translate(310, 190)">
                      <circle cx="0" cy="0" r="5" fill="#0d9488" stroke="#ffffff" stroke-width="2" />
                      <rect x="-38" y="-28" width="76" height="19" rx="5" fill="#ffffff" stroke="#0d9488" stroke-width="1" />
                      <text x="0" y="-15" fill="#0f766e" font-size="9" font-weight="700" text-anchor="middle" font-family="sans-serif">Birulia Bridge</text>
                    </g>

                    <!-- Destination Pin: DIU Daffodil Smart City -->
                    <g transform="translate(570, 85)">
                      <circle cx="0" cy="0" r="14" fill="#10b981" opacity="0.3" class="map-pulse-halo" />
                      <circle cx="0" cy="0" r="8" fill="#10b981" stroke="#ffffff" stroke-width="2.5" />
                      <rect x="-64" y="-36" width="128" height="24" rx="6" fill="#065f46" stroke="#34d399" stroke-width="1.2" />
                      <text x="0" y="-20" fill="#ffffff" font-size="10.5" font-weight="800" text-anchor="middle" font-family="sans-serif">🎓 DIU Smart City</text>
                    </g>
                  </svg>

                  <!-- Map Floating Stats Strip -->
                  <div class="map-route-stats-pill">
                    <div class="map-stats-col">
                      <span class="stats-label">Active Corridor</span>
                      <span class="stats-value">Mirpur 10 ⇄ DIU Smart City</span>
                    </div>
                    <div class="map-stats-divider"></div>
                    <div class="map-stats-col">
                      <span class="stats-label">Avg. Distance</span>
                      <span class="stats-value">18.5 km (~32m)</span>
                    </div>
                    <div class="map-stats-divider"></div>
                    <div class="map-stats-col">
                      <span class="stats-label">Verified Riders</span>
                      <span class="stats-value highlight-value">12+ Daily Matches</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <!-- Route Details & Matching Panel -->
            <div class="route-info-panel">
              <div class="route-card-surface">
                <div class="route-panel-badge">
                  <span class="route-panel-dot"></span>
                  ${t("route_panel_title")}
                </div>

                <div class="route-selector-box">
                  <div class="route-point-row">
                    <div class="route-marker-dot pickup-dot"></div>
                    <div class="route-point-details">
                      <span class="point-label">${t("route_panel_from")}</span>
                      <span class="point-address">Mirpur 10 / Uttara Sector 7</span>
                    </div>
                  </div>

                  <div class="route-connector-line"></div>

                  <div class="route-point-row">
                    <div class="route-marker-dot campus-dot"></div>
                    <div class="route-point-details">
                      <span class="point-label">${t("route_panel_to")}</span>
                      <span class="point-address">DIU Daffodil Smart City, Ashulia</span>
                    </div>
                  </div>
                </div>

                <div class="route-benefits-mini">
                  <div class="route-mini-feature">
                    <div class="mini-feature-icon">⚡</div>
                    <div>
                      <div class="mini-title">Peer Ride Matching</div>
                      <div class="mini-desc">Algorithmic corridor matching with classmates</div>
                    </div>
                  </div>

                  <div class="route-mini-feature">
                    <div class="mini-feature-icon">৳</div>
                    <div>
                      <div class="mini-title">Fair Fuel Share (~৳50–70)</div>
                      <div class="mini-desc">Actual expense offset, zero commercial markup</div>
                    </div>
                  </div>

                  <div class="route-mini-feature">
                    <div class="mini-feature-icon">🛡️</div>
                    <div>
                      <div class="mini-title">1:1 Safety Helmet</div>
                      <div class="mini-desc">Mandatory protection on every single campus trip</div>
                    </div>
                  </div>
                </div>

                <a href="#/rides" class="route-panel-action-btn">
                  <span>${t("route_btn_search")}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </a>
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 7. BUILT FOR EVERYDAY STUDENT COMMUTES (SPLIT MOBILITY)             -->
      <!-- ================================================================== -->
      <section class="section split-mobility-section" id="explore-mobility">
        <div class="split-bg-accent-shape split-shape-1" aria-hidden="true"></div>
        <div class="split-bg-accent-shape split-shape-2" aria-hidden="true"></div>

        <div class="container split-container">
          <div class="split-mobility-grid">
            
            <div class="split-mobility-visual">
              <div class="split-image-container">
                <div class="split-image-backdrop" aria-hidden="true"></div>
                <div class="split-image-card">
                  <img src="/images/slide-campus.jpg" alt="University students commuting safely on campus" class="split-main-image" loading="lazy" />
                  <div class="split-image-badge">
                    <div class="badge-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      </svg>
                    </div>
                    <div class="badge-text-group">
                      <span class="badge-title">Campus Verified</span>
                      <span class="badge-caption">Student Community Only</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="split-mobility-content">
              <h2 class="split-heading">${t("explore_title")}</h2>
              <div class="split-heading-accent-line" aria-hidden="true"></div>
              <p class="split-lead-text">${t("explore_desc")}</p>

              <ul class="split-benefits-list">
                <li class="split-benefit-item">
                  <span class="benefit-check-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </span>
                  <span>${t("explore_item1")}</span>
                </li>
                <li class="split-benefit-item">
                  <span class="benefit-check-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </span>
                  <span>${t("explore_item2")}</span>
                </li>
                <li class="split-benefit-item">
                  <span class="benefit-check-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </span>
                  <span>${t("explore_item3")}</span>
                </li>
                <li class="split-benefit-item">
                  <span class="benefit-check-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </span>
                  <span>${t("explore_item4")}</span>
                </li>
                <li class="split-benefit-item">
                  <span class="benefit-check-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </span>
                  <span>${t("explore_item5")}</span>
                </li>
              </ul>

              <div class="split-cta-action">
                <a href="/how-it-works" class="split-action-btn">
                  <span>${t("explore_cta_btn").replace(/\s*→\s*$/, "")}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="split-btn-arrow" aria-hidden="true">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 8. EVERYTHING YOU NEED FOR A BETTER CAMPUS COMMUTE                 -->
      <!-- ================================================================== -->
      <section class="section smart-features-section" id="platform-features">
        <div class="features-bg-accent-shape features-shape-1" aria-hidden="true"></div>
        <div class="features-bg-accent-shape features-shape-2" aria-hidden="true"></div>

        <div class="container features-container">
          <div class="section-header-center features-header-block">
            <h2 class="section-title features-main-title">${t("features_title")}</h2>
            <div class="features-header-accent-line" aria-hidden="true"></div>
            <p class="section-subtitle features-subtitle">${t("features_subtitle")}</p>
          </div>

          <div class="features-grid-wrapper">
            <div class="features-6-grid">
              
              <!-- Feature 1: Smart Ride Matching -->
              <div class="feature-card-modern feature-card-step1">
                <div class="feature-card-top-bar"></div>
                <div class="feature-flow-connector" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </div>
                <div class="feature-icon-badge">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </div>
                <h3 class="feature-card-title">${t("feat_card1_title")}</h3>
                <p class="feature-card-desc">${t("feat_card1_desc")}</p>
                <div class="feature-card-footer-accent"></div>
              </div>

              <!-- Feature 2: Route-Based Discovery -->
              <div class="feature-card-modern feature-card-step2">
                <div class="feature-card-top-bar"></div>
                <div class="feature-flow-connector" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </div>
                <div class="feature-icon-badge">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                </div>
                <h3 class="feature-card-title">${t("feat_card2_title")}</h3>
                <p class="feature-card-desc">${t("feat_card2_desc")}</p>
                <div class="feature-card-footer-accent"></div>
              </div>

              <!-- Feature 3: Trusted Rider Profiles -->
              <div class="feature-card-modern feature-card-step3">
                <div class="feature-card-top-bar"></div>
                <div class="feature-icon-badge">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                  </svg>
                </div>
                <h3 class="feature-card-title">${t("feat_card3_title")}</h3>
                <p class="feature-card-desc">${t("feat_card3_desc")}</p>
                <div class="feature-card-footer-accent"></div>
              </div>

              <!-- Feature 4: Ride Updates -->
              <div class="feature-card-modern feature-card-step4">
                <div class="feature-card-top-bar"></div>
                <div class="feature-flow-connector" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </div>
                <div class="feature-icon-badge">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                  </svg>
                </div>
                <h3 class="feature-card-title">${t("feat_card4_title")}</h3>
                <p class="feature-card-desc">${t("feat_card4_desc")}</p>
                <div class="feature-card-footer-accent"></div>
              </div>

              <!-- Feature 5: Motorcycle Management -->
              <div class="feature-card-modern feature-card-step5">
                <div class="feature-card-top-bar"></div>
                <div class="feature-flow-connector" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M5 12h14"></path>
                    <path d="m12 5 7 7-7 7"></path>
                  </svg>
                </div>
                <div class="feature-icon-badge">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="6" cy="17" r="4"></circle>
                    <circle cx="18" cy="17" r="4"></circle>
                    <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                    <path d="M7 11h8"></path>
                  </svg>
                </div>
                <h3 class="feature-card-title">${t("feat_card5_title")}</h3>
                <p class="feature-card-desc">${t("feat_card5_desc")}</p>
                <div class="feature-card-footer-accent"></div>
              </div>

              <!-- Feature 6: Multi-University Ready -->
              <div class="feature-card-modern feature-card-step6">
                <div class="feature-card-top-bar"></div>
                <div class="feature-icon-badge">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="2" y1="12" x2="22" y2="12"></line>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"></path>
                  </svg>
                </div>
                <h3 class="feature-card-title">${t("feat_card6_title")}</h3>
                <p class="feature-card-desc">${t("feat_card6_desc")}</p>
                <div class="feature-card-footer-accent"></div>
              </div>

            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 9. BUILT AROUND STUDENT SAFETY & TRUST                             -->
      <!-- ================================================================== -->
      <section class="section safety-trust-section" id="safety-trust">
        <div class="safety-bg-accent-shape safety-shape-1" aria-hidden="true"></div>
        <div class="safety-bg-accent-shape safety-shape-2" aria-hidden="true"></div>
        <div class="container">
          <div class="safety-trust-layout">
            
            <div class="safety-trust-content">
              <h2 class="safety-trust-heading">${t("safety_trust_title")}</h2>
              <div class="safety-heading-accent-line" aria-hidden="true"></div>
              <p class="safety-trust-description">${t("safety_trust_desc")}</p>

              <div class="safety-points-grid">
                <div class="safety-point-card">
                  <div class="safety-point-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                  <div class="safety-point-text">${t("safety_trust_item1")}</div>
                </div>

                <div class="safety-point-card">
                  <div class="safety-point-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                  <div class="safety-point-text">${t("safety_trust_item2")}</div>
                </div>

                <div class="safety-point-card">
                  <div class="safety-point-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                  <div class="safety-point-text">${t("safety_trust_item3")}</div>
                </div>

                <div class="safety-point-card">
                  <div class="safety-point-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                  <div class="safety-point-text">${t("safety_trust_item4")}</div>
                </div>

                <div class="safety-point-card">
                  <div class="safety-point-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </div>
                  <div class="safety-point-text">${t("safety_trust_item5")}</div>
                </div>
              </div>

              <div class="safety-trust-cta-wrap">
                <a href="#/safety" class="safety-action-btn">
                  <span>${(t("safety_trust_cta") || "").replace(/\s*→\s*$/, "")}</span>
                  <svg class="safety-btn-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </a>
              </div>
            </div>

            <div class="safety-trust-visual">
              <div class="safety-image-backdrop" aria-hidden="true"></div>
              <div class="safety-image-container">
                <img src="/images/slide-costshare.jpg" alt="Motorcycle rider and passenger commuting responsibly with helmets" class="safety-main-image" loading="lazy" />
                <div class="safety-floating-badge">
                  <div class="shield-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    </svg>
                  </div>
                  <div class="safety-floating-badge-text">
                    <div class="safety-badge-title">1:1 Helmet Safety</div>
                    <div class="safety-badge-caption">Mandatory for every trip</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 10. BUILT TO CONNECT UNIVERSITY COMMUNITIES                        -->
      <!-- ================================================================== -->
      <section class="section uni-network-section" id="universities">
        <div class="network-bg-shape network-shape-1" aria-hidden="true"></div>
        <div class="network-bg-shape network-shape-2" aria-hidden="true"></div>
        <div class="container">
          <div class="network-header-block">
            <h2 class="network-section-title">${t("network_title")}</h2>
            <div class="network-heading-accent-line" aria-hidden="true"></div>
            <p class="network-section-subtitle">${t("network_desc")}</p>
          </div>

          <div class="uni-network-grid">
            
            <!-- Active Pilot Card: DIU -->
            <div class="network-card network-pilot-card">
              <div class="network-card-top-bar" aria-hidden="true"></div>
              
              <div class="network-card-header">
                <div class="network-badge-wrap">
                  <span class="network-pilot-badge">
                    <span class="network-live-pulse" aria-hidden="true"></span>
                    ${t("network_pilot_tag")}
                  </span>
                </div>
                <div class="network-status-indicator">
                  <span class="network-status-text">Live Pilot</span>
                </div>
              </div>

              <h3 class="network-uni-name">${t("network_pilot_name")}</h3>

              <div class="network-corridors-tag">
                <div class="network-tag-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                </div>
                <span>${t("network_pilot_routes")}</span>
              </div>

              <p class="network-card-desc">${t("network_pilot_desc")}</p>

              <div class="network-card-highlights">
                <span class="network-micro-pill">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  Ashulia Highway Routes
                </span>
                <span class="network-micro-pill">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  0% Commercial Commission
                </span>
              </div>

              <div class="network-card-actions">
                <a href="#/universities" class="network-btn network-btn-pilot">
                  <span>${t("network_btn_explore")}</span>
                  <svg class="network-btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                </a>
              </div>
            </div>

            <!-- Future Campus Expansion Card -->
            <div class="network-card network-expansion-card">
              <div class="network-card-top-bar" aria-hidden="true"></div>

              <div class="network-card-header">
                <div class="network-badge-wrap">
                  <span class="network-expansion-badge">
                    <span class="network-expansion-icon-dot" aria-hidden="true"></span>
                    Multi-Tenant Ready
                  </span>
                </div>
                <div class="network-status-indicator">
                  <span class="network-status-text expansion-text">Open for Expansion</span>
                </div>
              </div>

              <h3 class="network-uni-name">${t("network_future_title")}</h3>

              <div class="network-corridors-tag expansion-corridor">
                <div class="network-tag-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"></path></svg>
                </div>
                <span>Scalable Across Public &amp; Private Campuses</span>
              </div>

              <p class="network-card-desc">${t("network_future_desc")}</p>

              <div class="network-card-highlights">
                <span class="network-micro-pill expansion-pill">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  Custom Corridor Topology
                </span>
                <span class="network-micro-pill expansion-pill">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  Institutional Email Auth
                </span>
              </div>

              <div class="network-card-actions">
                <a href="#/universities#request" class="network-btn network-btn-expansion">
                  <span>${t("network_btn_request")}</span>
                  <svg class="network-btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 11. CAMPUS EXPERIENCE / PLATFORM VISUAL                            -->
      <!-- ================================================================== -->
      <section class="section campus-exp-section" id="campus-experience">
        <div class="container">
          <div class="campus-exp-layout">
            
            <div class="exp-visual-col">
              <div class="exp-image-backdrop" aria-hidden="true"></div>
              <div class="exp-image-card">
                <img src="/images/gallery-campus-rider.jpg" alt="University student with helmet commuting by motorcycle outside campus" class="exp-main-image" loading="lazy" />
                
                <div class="exp-floating-badge exp-badge-top">
                  <div class="exp-badge-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      <polyline points="9 12 11 14 15 10"></polyline>
                    </svg>
                  </div>
                  <div class="exp-badge-text">
                    <div class="exp-badge-title">Verified Student Commute</div>
                    <div class="exp-badge-sub">Institutional ID Authentication</div>
                  </div>
                </div>

                <div class="exp-floating-badge exp-badge-bottom">
                  <div class="exp-badge-icon exp-pulse-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2dd4bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="6" cy="17" r="4"></circle>
                      <circle cx="18" cy="17" r="4"></circle>
                      <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                      <path d="M7 11h8"></path>
                    </svg>
                  </div>
                  <div class="exp-badge-text">
                    <div class="exp-badge-title">100% University Peer Network</div>
                    <div class="exp-badge-sub">0% Corporate Markups</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="exp-content-col">
              <h2 class="exp-heading">${t("exp_title")}</h2>
              <div class="exp-heading-accent-line" aria-hidden="true"></div>
              <p class="exp-subtitle">${t("exp_subtitle")}</p>

              <div class="exp-points-list">
                <div class="exp-point-item">
                  <div class="exp-point-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
                    </svg>
                  </div>
                  <div class="exp-point-text">${t("exp_point1")}</div>
                </div>

                <div class="exp-point-item">
                  <div class="exp-point-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                      <line x1="6" y1="12" x2="18" y2="12"></line>
                      <line x1="12" y1="9" x2="12" y2="15"></line>
                    </svg>
                  </div>
                  <div class="exp-point-text">${t("exp_point2")}</div>
                </div>

                <div class="exp-point-item">
                  <div class="exp-point-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <polyline points="16 11 18 13 22 9"></polyline>
                    </svg>
                  </div>
                  <div class="exp-point-text">${t("exp_point3")}</div>
                </div>

                <div class="exp-point-item">
                  <div class="exp-point-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="18" cy="5" r="3"></circle>
                      <circle cx="6" cy="12" r="3"></circle>
                      <circle cx="18" cy="19" r="3"></circle>
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                    </svg>
                  </div>
                  <div class="exp-point-text">${t("exp_point4")}</div>
                </div>
              </div>

              <div class="exp-cta-wrap">
                <a href="#/rides" class="exp-action-btn">
                  <span>${t("exp_cta_btn")}</span>
                  <svg class="exp-btn-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 12. PLATFORM JOURNEY / RIDE FLOW VISUAL                            -->
      <!-- ================================================================== -->
      <section class="section platform-flow-section" id="platform-flow">
        <div class="container">
          
          <div class="flow-header-block">
            <h2 class="flow-heading">${t("flow_title")}</h2>
            <div class="flow-heading-accent-line" aria-hidden="true"></div>
            <p class="flow-subtitle">${t("flow_subtitle")}</p>
          </div>

          <div class="flow-steps-grid">
            
            <!-- Step 1: Choose Route -->
            <div class="flow-step-card flow-step-1">
              <div class="flow-step-icon-wrap icon-teal">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
              <div class="flow-connector-arrow" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </div>
              <h3 class="flow-step-title">${t("flow_step1_title")}</h3>
              <p class="flow-step-desc">${t("flow_step1_desc")}</p>
            </div>

            <!-- Step 2: Find a Match -->
            <div class="flow-step-card flow-step-2">
              <div class="flow-step-icon-wrap icon-cyan">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"></path>
                </svg>
              </div>
              <div class="flow-connector-arrow" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </div>
              <h3 class="flow-step-title">${t("flow_step2_title")}</h3>
              <p class="flow-step-desc">${t("flow_step2_desc")}</p>
            </div>

            <!-- Step 3: Connect Instantly -->
            <div class="flow-step-card flow-step-3">
              <div class="flow-step-icon-wrap icon-blue">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <polyline points="16 11 18 13 22 9"></polyline>
                </svg>
              </div>
              <div class="flow-connector-arrow" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
              </div>
              <h3 class="flow-step-title">${t("flow_step3_title")}</h3>
              <p class="flow-step-desc">${t("flow_step3_desc")}</p>
            </div>

            <!-- Step 4: Commute Together -->
            <div class="flow-step-card flow-step-4">
              <div class="flow-step-icon-wrap icon-emerald">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="6" cy="17" r="4"></circle>
                  <circle cx="18" cy="17" r="4"></circle>
                  <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                  <path d="M7 11h8"></path>
                </svg>
              </div>
              <h3 class="flow-step-title">${t("flow_step4_title")}</h3>
              <p class="flow-step-desc">${t("flow_step4_desc")}</p>
            </div>

          </div>

        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 13. FAQ SECTION (FREQUENTLY ASKED QUESTIONS)                       -->
      <!-- ================================================================== -->
      <section class="section faq-section" id="faq">
        <div class="container">
          <div class="section-header-center">
            <span class="badge badge-primary">${t("home_faq_badge")}</span>
            <h2 class="section-title">${t("home_faq_title")}</h2>
            <p class="section-subtitle">${t("home_faq_subtitle")}</p>
          </div>

          <div class="accordion home-faq-accordion" id="home-faq-accordion">
            
            <!-- Item 1: What is Varsity Chaka -->
            <div class="accordion-item active" data-faq-index="1">
              <button class="accordion-header" aria-expanded="true">
                <span class="faq-question">${t("home_faq_q1")}</span>
                <span class="accordion-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div class="accordion-body">
                <p>${t("home_faq_a1")}</p>
              </div>
            </div>

            <!-- Item 2: Who can use -->
            <div class="accordion-item" data-faq-index="2">
              <button class="accordion-header" aria-expanded="false">
                <span class="faq-question">${t("home_faq_q2")}</span>
                <span class="accordion-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div class="accordion-body">
                <p>${t("home_faq_a2")}</p>
              </div>
            </div>

            <!-- Item 3: Commercial service? -->
            <div class="accordion-item" data-faq-index="3">
              <button class="accordion-header" aria-expanded="false">
                <span class="faq-question">${t("home_faq_q3")}</span>
                <span class="accordion-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div class="accordion-body">
                <p>${t("home_faq_a3")}</p>
              </div>
            </div>

            <!-- Item 4: Cost sharing -->
            <div class="accordion-item" data-faq-index="4">
              <button class="accordion-header" aria-expanded="false">
                <span class="faq-question">${t("home_faq_q4")}</span>
                <span class="accordion-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div class="accordion-body">
                <p>${t("home_faq_a4")}</p>
              </div>
            </div>

            <!-- Item 5: How verified -->
            <div class="accordion-item" data-faq-index="5">
              <button class="accordion-header" aria-expanded="false">
                <span class="faq-question">${t("home_faq_q5")}</span>
                <span class="accordion-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div class="accordion-body">
                <p>${t("home_faq_a5")}</p>
              </div>
            </div>

            <!-- Item 6: Multi-University Support -->
            <div class="accordion-item" data-faq-index="6">
              <button class="accordion-header" aria-expanded="false">
                <span class="faq-question">${t("home_faq_q6")}</span>
                <span class="accordion-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </span>
              </button>
              <div class="accordion-body">
                <p>${t("home_faq_a6")}</p>
              </div>
            </div>

          </div>

          <div class="faq-footer-wrap text-center">
            <a href="#/faq" class="btn btn-outline faq-all-btn">
              ${t("faq_all_btn")}
            </a>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 14. FINAL CALL TO ACTION BANNER                                    -->
      <!-- ================================================================== -->
      <section class="section final-cta-section text-center" aria-label="Join Platform">
        <div class="cta-bg-shape cta-shape-1" aria-hidden="true"></div>
        <div class="cta-bg-shape cta-shape-2" aria-hidden="true"></div>
        <div class="container final-cta-container">
          <div class="final-cta-card">
            <span class="badge badge-accent final-cta-badge">${t("final_cta_badge")}</span>
            <h2 class="final-cta-title">${t("final_cta_title")}</h2>
            <p class="final-cta-desc">
              ${t("final_cta_desc")}
            </p>
            <div class="final-cta-actions">
              <a href="#/register" class="btn btn-primary btn-lg cta-btn-register">
                <span>${t("final_cta_btn_start")}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </a>
              <a href="#/how-it-works" class="btn btn-outline btn-lg cta-btn-safety">
                ${t("final_cta_btn_learn")}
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
 * - 5-Slide Responsive Banner Carousel with Auto-play (4.5s), Manual Controls, Touch Swipe, and Pause on Hover
 * - Single-item expanding FAQ Accordion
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
  const slideDuration = 4500; // 4.5 seconds auto-play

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

  // Pause on hover (Desktop)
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
