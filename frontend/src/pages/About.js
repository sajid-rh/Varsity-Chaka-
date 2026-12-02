import { t } from "../utils/i18n.js";
import { renderInfoSubnav } from "../components/InfoSubnav.js";

/**
 * About Page View (Modern, Premium, Fully Bilingual, Multi-Section)
 */
export function renderAboutPage() {
  return `
    <div class="about-page-wrapper">
      
      <!-- ================================================================== -->
      <!-- 1. HERO SECTION (ENHANCED WITH ABSTRACT ROUTE ACCENTS & CTA)       -->
      <!-- ================================================================== -->
      <section class="about-hero-section">
        <div class="about-hero-bg-shape hero-shape-1" aria-hidden="true"></div>
        <div class="about-hero-bg-shape hero-shape-2" aria-hidden="true"></div>
        
        <div class="container text-center about-hero-container">
          ${renderInfoSubnav("about")}

          <div class="about-hero-badge-pill">
            <span class="about-hero-badge-dot"></span>
            <span>${t("about_badge")}</span>
          </div>

          <h1 class="about-hero-title">${t("about_title")}</h1>
          
          <div class="about-heading-accent-line" aria-hidden="true"></div>

          <p class="about-hero-desc">
            ${t("about_desc")}
          </p>

          <div class="about-hero-cta-wrap">
            <a href="#/how-it-works" class="about-btn-primary">
              <span>${t("about_hero_cta")}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </a>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 2. CORE CHALLENGE & OUR GUIDING PILLARS                             -->
      <!-- ================================================================== -->
      <!-- SECTION 2: THE CAMPUS COMMUTE BOTTLENECK & GUIDING PILLARS         -->
      <!-- ================================================================== -->
      <section class="section about-challenge-section">
        <div class="container">
          <!-- Top: Challenge Header -->
          <div class="about-challenge-header-block">
            <h2 class="about-section-heading">${t("about_challenge_title")}</h2>
            <div class="about-heading-subline" aria-hidden="true"></div>
          </div>

          <!-- Challenge Story & Highlight Grid -->
          <div class="about-challenge-story-grid">
            <div class="about-challenge-story-left">
              <p class="about-text-lead">
                ${t("about_challenge_p1")}
              </p>
              <p class="about-text-body">
                ${t("about_challenge_p2")}
              </p>
            </div>

            <div class="about-challenge-story-right">
              <div class="about-challenge-callout">
                <div class="callout-icon-wrap" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                  </svg>
                </div>
                <div class="callout-content">
                  <strong class="callout-lead">${t("about_challenge_p3_strong")}</strong>
                  <span class="callout-body">${t("about_challenge_p3")}</span>
                </div>
              </div>

              <!-- Quick Trust Chips -->
              <div class="about-trust-chips">
                <div class="trust-chip">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                  <span>100% University Verified</span>
                </div>
                <div class="trust-chip">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="6" y1="12" x2="18" y2="12"></line></svg>
                  <span>0% Commercial Surcharges</span>
                </div>
                <div class="trust-chip">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                  <span>1:1 Mandatory Safety Helmets</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Bottom: Guiding Pillars in 3 Separate Cards (3-Column Grid on Desktop) -->
          <div class="about-pillars-section-wrapper">
            <div class="about-pillars-header">
              <div class="pillars-header-icon-wrap" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                </svg>
              </div>
              <div class="pillars-header-text">
                <h3 class="about-pillars-block-title">${t("about_pillars_title")}</h3>
                <p class="about-pillars-block-subtitle">Core platform commitments guiding our university peer mobility network</p>
              </div>
            </div>

            <div class="about-pillars-grid">
              <!-- Pillar Card 1: Non-Commercial Ethics -->
              <div class="about-pillar-card">
                <div class="pillar-card-top-bar" aria-hidden="true"></div>
                <div class="pillar-card-header">
                  <div class="pillar-card-icon-wrap" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                      <line x1="6" y1="12" x2="18" y2="12"></line>
                      <circle cx="16" cy="16" r="1"></circle>
                    </svg>
                  </div>
                  <span class="pillar-card-tag">Fair Fare Sharing</span>
                </div>
                <h4 class="pillar-card-title">${t("about_pillar1_title")}</h4>
                <p class="pillar-card-desc">${t("about_pillar1_desc")}</p>
              </div>

              <!-- Pillar Card 2: Exclusively Verified Peers -->
              <div class="about-pillar-card">
                <div class="pillar-card-top-bar" aria-hidden="true"></div>
                <div class="pillar-card-header">
                  <div class="pillar-card-icon-wrap" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      <polyline points="9 12 11 14 15 10"></polyline>
                    </svg>
                  </div>
                  <span class="pillar-card-tag">Strict Verification</span>
                </div>
                <h4 class="pillar-card-title">${t("about_pillar2_title")}</h4>
                <p class="pillar-card-desc">${t("about_pillar2_desc")}</p>
              </div>

              <!-- Pillar Card 3: Multi-University Scalability -->
              <div class="about-pillar-card">
                <div class="pillar-card-top-bar" aria-hidden="true"></div>
                <div class="pillar-card-header">
                  <div class="pillar-card-icon-wrap" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="2" y1="12" x2="22" y2="12"></line>
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                    </svg>
                  </div>
                  <span class="pillar-card-tag">Campus Network</span>
                </div>
                <h4 class="pillar-card-title">${t("about_pillar3_title")}</h4>
                <p class="pillar-card-desc">${t("about_pillar3_desc")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 3. NEW SECTION — CAMPUS MOBILITY IN ACTION                         -->
      <!-- ================================================================== -->
      <section class="section about-action-section">
        <div class="container">
          
          <div class="about-section-header-center">
            <span class="badge badge-primary about-pill-badge">Campus Reality</span>
            <h2 class="about-section-heading">${t("about_action_title")}</h2>
            <div class="about-heading-subline center" aria-hidden="true"></div>
            <p class="about-section-subheading">${t("about_action_subtitle")}</p>
          </div>

          <div class="about-action-grid">
            
            <!-- Large Featured Commuting Card (Meta Animated B&W Canvas) -->
            <div class="about-action-feature-card">
              <div class="meta-bw-canvas">
                <div class="meta-orbit-ring meta-orbit-ring-lg">
                  <div class="meta-orbit-dot"></div>
                </div>
                <div class="meta-icon-center anim-meta-float">
                  <div class="meta-icon-badge meta-icon-badge-lg">
                    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="5.5" cy="17.5" r="3.5"></circle>
                      <circle cx="18.5" cy="17.5" r="3.5"></circle>
                      <path d="M15 6h-3l-2.5 4.5H16l1.5-2.5H21"></path>
                      <path d="M9.5 10.5 6 17.5"></path>
                      <path d="M14 17.5l-3.5-7"></path>
                      <circle cx="12" cy="5" r="1.5" fill="#ffffff"></circle>
                    </svg>
                  </div>
                </div>
                <!-- Dynamic Waypoint Trail (Animated) -->
                <svg style="position: absolute; bottom: 120px; width: 80%; height: 40px; pointer-events: none;" viewBox="0 0 400 40">
                  <path d="M 20 20 Q 200 -5 380 20" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2" class="anim-meta-dash" />
                  <circle cx="20" cy="20" r="4" fill="#ffffff" />
                  <circle cx="200" cy="8" r="4" fill="#ffffff" class="anim-meta-pulse" />
                  <circle cx="380" cy="20" r="5" fill="#ffffff" />
                </svg>
              </div>
              <div class="about-action-overlay">
                <span class="action-tag">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  Verified Student Community
                </span>
                <h3 class="action-card-title">Real Campus Corridors, Safer Everyday Travel</h3>
                <p class="action-card-sub">Connecting peers traveling between suburban hubs and university campuses.</p>
              </div>
            </div>

            <!-- Supporting Visual Cards Grid (Meta Animated B&W Icons) -->
            <div class="about-action-side-cards">
              
              <!-- Card 1 -->
              <div class="about-action-mini-card">
                <div class="meta-icon-thumb">
                  <div class="meta-thumb-ring"></div>
                  <div class="anim-meta-float">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                      <path d="M9 12l2 2 4-4"></path>
                    </svg>
                  </div>
                </div>
                <div class="mini-card-details">
                  <span class="mini-card-badge">Safer Daily Commutes</span>
                  <h4 class="mini-card-title">1:1 Safety Helmet Protection</h4>
                  <p class="mini-card-desc">Every trip enforces protective gear and verified student identification.</p>
                </div>
              </div>

              <!-- Card 2 -->
              <div class="about-action-mini-card">
                <div class="meta-icon-thumb">
                  <div class="meta-thumb-ring"></div>
                  <div class="anim-meta-pulse">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                      <path d="M12 2v2"></path>
                      <path d="M12 20v2"></path>
                    </svg>
                  </div>
                </div>
                <div class="mini-card-details">
                  <span class="mini-card-badge">Smart Route Matching</span>
                  <h4 class="mini-card-title">Classmate Timetable Synergy</h4>
                  <p class="mini-card-desc">Find class peers traveling the same corridor within 15-minute windows.</p>
                </div>
              </div>

              <!-- Card 3 -->
              <div class="about-action-mini-card">
                <div class="meta-icon-thumb">
                  <div class="meta-thumb-ring"></div>
                  <div class="anim-meta-float">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="2" y="6" width="20" height="12" rx="2"></rect>
                      <circle cx="12" cy="12" r="2.5"></circle>
                      <path d="M6 12h.01M18 12h.01"></path>
                    </svg>
                  </div>
                </div>
                <div class="mini-card-details">
                  <span class="mini-card-badge">Fair Fare Sharing</span>
                  <h4 class="mini-card-title">True Fuel Expense Offset</h4>
                  <p class="mini-card-desc">Direct peer fuel offset (~৳50–70) with 0% corporate commissions or surge pricing.</p>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 4. UNIVERSITY MOBILITY NETWORK (ROUTE & MAP)                       -->
      <!-- ================================================================== -->
      <section class="section about-routes-section">
        <div class="container">
          
          <div class="about-section-header-center">
            <h2 class="about-section-heading">${t("about_routes_title")}</h2>
            <div class="about-heading-subline center" aria-hidden="true"></div>
            <p class="about-section-subheading">${t("about_routes_subtitle")}</p>
          </div>

          <div class="about-routes-layout">
            
            <!-- Illustrated Custom Vector University Mobility Network Canvas -->
            <div class="about-map-viewport">
              <div class="about-map-surface">
                
                <div class="about-map-header-bar">
                  <div class="map-status-pill">
                    <span class="map-live-dot"></span>
                    <span>University Mobility Network</span>
                  </div>
                  <span class="map-corridor-label">Intelligent Cross-Campus Peer Routing</span>
                </div>

                <div class="about-svg-canvas-wrap">
                  <svg class="about-route-svg" viewBox="0 0 700 360" preserveAspectRatio="xMidYMid meet">
                    <defs>
                      <linearGradient id="routeGradTeal" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#38b6ff" />
                        <stop offset="60%" stop-color="#0284c7" />
                        <stop offset="100%" stop-color="#2563eb" />
                      </linearGradient>
                      <linearGradient id="routeGradBlue" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#2563eb" />
                        <stop offset="50%" stop-color="#38bdf8" />
                        <stop offset="100%" stop-color="#38b6ff" />
                      </linearGradient>
                      <filter id="routeGlowTeal" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#38b6ff" flood-opacity="0.45" />
                      </filter>
                      <filter id="routeGlowBlue" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#2563eb" flood-opacity="0.4" />
                      </filter>
                    </defs>

                    <!-- Background Base Map -->
                    <rect width="700" height="360" fill="#f8fafc" rx="14" />
                    
                    <!-- Water / River contour -->
                    <path d="M-10 180 Q 180 230, 360 160 T 710 200 L 710 370 L -10 370 Z" fill="#e0f2fe" opacity="0.55" />
                    
                    <!-- Campus & City Zones -->
                    <rect x="50" y="35" width="115" height="75" rx="10" fill="#e2e8f0" opacity="0.45" />
                    <rect x="525" y="40" width="130" height="80" rx="10" fill="#dcfce7" opacity="0.5" />
                    <rect x="65" y="225" width="125" height="80" rx="10" fill="#f1f5f9" opacity="0.8" />
                    <rect x="515" y="225" width="140" height="85" rx="10" fill="#e0f2fe" opacity="0.5" />
                    <rect x="280" y="130" width="140" height="90" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4,4" opacity="0.9" />

                    <!-- Grid Roads / Streets -->
                    <path d="M 30 60 L 670 60 M 30 140 L 670 140 M 30 220 L 670 220 M 30 300 L 670 300" stroke="#e2e8f0" stroke-width="1.8" stroke-dasharray="4,4" />
                    <path d="M 120 20 L 120 340 M 240 20 L 240 340 M 360 20 L 360 340 M 480 20 L 480 340 M 600 20 L 600 340" stroke="#e2e8f0" stroke-width="1.8" stroke-dasharray="4,4" />

                    <!-- Major Arterial Highways -->
                    <path d="M 40 310 C 140 270, 210 190, 350 175 S 520 110, 660 60" stroke="#cbd5e1" stroke-width="8" stroke-linecap="round" fill="none" opacity="0.75" />
                    <path d="M 80 40 C 180 120, 270 180, 420 230 S 560 270, 660 310" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.65" />

                    <!-- Curved Active Route Lines -->
                    <!-- Corridor A: North Campus -> Student Hub -> Main Campus -->
                    <path d="M 115 80 C 190 80, 240 175, 350 175 S 500 265, 580 265" stroke="url(#routeGradTeal)" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#routeGlowTeal)" />
                    <path d="M 115 80 C 190 80, 240 175, 350 175 S 500 265, 580 265" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="8,12" fill="none" class="animated-route-flow" />

                    <!-- Corridor B: City Gate -> Central University Zone -> Student Hub -->
                    <path d="M 130 265 C 220 265, 260 85, 390 80 S 490 80, 575 80" stroke="url(#routeGradBlue)" stroke-width="5" stroke-linecap="round" fill="none" filter="url(#routeGlowBlue)" />
                    <path d="M 130 265 C 220 265, 260 85, 390 80 S 490 80, 575 80" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-dasharray="7,11" fill="none" class="animated-route-flow-reverse" />

                    <!-- Corridor C: Central Zone -> Main Campus Connector -->
                    <path d="M 575 80 C 620 140, 620 205, 580 265" stroke="#38b6ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="5,6" fill="none" opacity="0.7" />

                    <!-- Waypoint Dots -->
                    <circle cx="215" cy="130" r="4" fill="#ffffff" stroke="#38b6ff" stroke-width="2" />
                    <circle cx="475" cy="225" r="4" fill="#ffffff" stroke="#0284c7" stroke-width="2" />
                    <circle cx="270" cy="180" r="4" fill="#ffffff" stroke="#2563eb" stroke-width="2" />

                    <!-- Commuter Mobility Markers (Pulsing Motorcycle Indicators) -->
                    <!-- Commuter on Corridor A -->
                    <g transform="translate(235, 145)">
                      <circle cx="0" cy="0" r="14" fill="#38b6ff" opacity="0.25" class="about-pulse" />
                      <circle cx="0" cy="0" r="8" fill="#38b6ff" stroke="#ffffff" stroke-width="2.5" />
                      <circle cx="0" cy="0" r="3" fill="#ffffff" />
                    </g>
                    <!-- Commuter on Corridor B -->
                    <g transform="translate(480, 80)">
                      <circle cx="0" cy="0" r="14" fill="#2563eb" opacity="0.25" class="about-pulse" />
                      <circle cx="0" cy="0" r="8" fill="#2563eb" stroke="#ffffff" stroke-width="2.5" />
                      <circle cx="0" cy="0" r="3" fill="#ffffff" />
                    </g>

                    <!-- Location 1: North Campus -->
                    <g transform="translate(115, 80)">
                      <circle cx="0" cy="0" r="10" fill="#0f766e" opacity="0.2" class="about-pulse" />
                      <circle cx="0" cy="0" r="6" fill="#0f766e" stroke="#ffffff" stroke-width="2" />
                      <rect x="-56" y="-32" width="112" height="23" rx="6" fill="#0f766e" />
                      <text x="0" y="-17" fill="#ffffff" font-size="9.5" font-weight="700" text-anchor="middle" font-family="sans-serif">North Campus</text>
                    </g>

                    <!-- Location 2: City Gate -->
                    <g transform="translate(130, 265)">
                      <circle cx="0" cy="0" r="10" fill="#1e293b" opacity="0.2" />
                      <circle cx="0" cy="0" r="6" fill="#1e293b" stroke="#ffffff" stroke-width="2" />
                      <rect x="-46" y="-30" width="92" height="22" rx="6" fill="#1e293b" />
                      <text x="0" y="-16" fill="#ffffff" font-size="9.5" font-weight="700" text-anchor="middle" font-family="sans-serif">City Gate</text>
                    </g>

                    <!-- Location 3: Student Hub -->
                    <g transform="translate(350, 175)">
                      <circle cx="0" cy="0" r="13" fill="#38b6ff" opacity="0.25" class="about-pulse" />
                      <circle cx="0" cy="0" r="7" fill="#ffffff" stroke="#38b6ff" stroke-width="2.5" />
                      <circle cx="0" cy="0" r="3" fill="#38b6ff" />
                      <rect x="-54" y="-32" width="108" height="23" rx="6" fill="#ffffff" stroke="#38b6ff" stroke-width="1.6" />
                      <text x="0" y="-17" fill="#0f766e" font-size="9.5" font-weight="800" text-anchor="middle" font-family="sans-serif">Student Hub</text>
                    </g>

                    <!-- Location 4: Central University Zone -->
                    <g transform="translate(575, 80)">
                      <circle cx="0" cy="0" r="12" fill="#1d4ed8" opacity="0.25" class="about-pulse" />
                      <circle cx="0" cy="0" r="6.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="2" />
                      <rect x="-76" y="-32" width="152" height="23" rx="6" fill="#1d4ed8" />
                      <text x="0" y="-17" fill="#ffffff" font-size="9.5" font-weight="700" text-anchor="middle" font-family="sans-serif">Central University Zone</text>
                    </g>

                    <!-- Location 5: Main Campus -->
                    <g transform="translate(580, 265)">
                      <circle cx="0" cy="0" r="14" fill="#065f46" opacity="0.3" class="about-pulse" />
                      <circle cx="0" cy="0" r="8" fill="#065f46" stroke="#ffffff" stroke-width="2.5" />
                      <rect x="-58" y="-34" width="116" height="24" rx="6" fill="#065f46" stroke="#34d399" stroke-width="1.3" />
                      <text x="0" y="-18" fill="#ffffff" font-size="10" font-weight="800" text-anchor="middle" font-family="sans-serif">Main Campus</text>
                    </g>
                  </svg>
                </div>

                <!-- Bottom Stats Bar -->
                <div class="about-map-stats-bar">
                  <div class="map-stat-item">
                    <span class="stat-k">ACTIVE NETWORK</span>
                    <span class="stat-v highlight">Multi-Campus</span>
                  </div>
                  <div class="stat-pipe"></div>
                  <div class="map-stat-item">
                    <span class="stat-k">ROUTE COVERAGE</span>
                    <span class="stat-v">Growing Network</span>
                  </div>
                  <div class="stat-pipe"></div>
                  <div class="map-stat-item">
                    <span class="stat-k">COMMUNITY MATCHING</span>
                    <span class="stat-v highlight">Smart &amp; Verified</span>
                  </div>
                </div>

              </div>
            </div>

            <!-- Route Info Cards Beside Map -->
            <div class="about-routes-info-col">
              
              <div class="about-route-info-card">
                <div class="route-info-icon icon-teal">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
                  </svg>
                </div>
                <div class="route-info-body">
                  <h4 class="route-info-title">${t("about_routes_card1_title")}</h4>
                  <p class="route-info-desc">${t("about_routes_card1_desc")}</p>
                </div>
              </div>

              <div class="about-route-info-card">
                <div class="route-info-icon icon-blue">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    <polyline points="9 12 11 14 15 10"></polyline>
                  </svg>
                </div>
                <div class="route-info-body">
                  <h4 class="route-info-title">${t("about_routes_card2_title")}</h4>
                  <p class="route-info-desc">${t("about_routes_card2_desc")}</p>
                </div>
              </div>

              <div class="about-route-info-card">
                <div class="route-info-icon icon-emerald">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                    <line x1="6" y1="12" x2="18" y2="12"></line>
                    <circle cx="16" cy="16" r="1"></circle>
                  </svg>
                </div>
                <div class="route-info-body">
                  <h4 class="route-info-title">${t("about_routes_card3_title")}</h4>
                  <p class="route-info-desc">${t("about_routes_card3_desc")}</p>
                </div>
              </div>

              <div class="about-routes-cta-wrap">
                <a href="#/how-it-works" class="about-btn-routes">
                  <span>${t("about_routes_btn")}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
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
      <!-- 5. MISSION STATEMENT (DARK PREMIUM SECTION WITH AMBIENT ROUTE)     -->
      <!-- ================================================================== -->
      <section class="section about-mission-section">
        <div class="about-mission-ambient-lines" aria-hidden="true"></div>
        <div class="container text-center about-mission-container">
          
          <div class="mission-quote-icon" aria-hidden="true">“</div>

          <span class="badge about-mission-badge">${t("about_mission_badge")}</span>
          
          <h2 class="about-mission-quote">
            ${t("about_mission_quote")}
          </h2>
          
          <div class="about-mission-divider" aria-hidden="true"></div>

          <p class="about-mission-desc">
            ${t("about_mission_desc")}
          </p>

          <!-- Mission Metric Badges -->
          <div class="about-mission-metrics">
            <div class="mission-metric-item">
              <span class="metric-num">100%</span>
              <span class="metric-lbl">Verified University Classmates</span>
            </div>
            <div class="mission-metric-sep" aria-hidden="true"></div>
            <div class="mission-metric-item">
              <span class="metric-num">0%</span>
              <span class="metric-lbl">Commercial Surcharges or Markups</span>
            </div>
            <div class="mission-metric-sep" aria-hidden="true"></div>
            <div class="mission-metric-item">
              <span class="metric-num">1:1</span>
              <span class="metric-lbl">Mandatory Helmet Standard</span>
            </div>
          </div>

        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 6. NEW SECTION — THE VARSITY CHAKA COMMUNITY (PHOTO GALLERY)       -->
      <!-- ================================================================== -->
      <section class="section about-gallery-section">
        <div class="container">
          
          <div class="about-section-header-center">
            <span class="badge badge-primary about-pill-badge">Student Life</span>
            <h2 class="about-section-heading">${t("about_gallery_title")}</h2>
            <div class="about-heading-subline center" aria-hidden="true"></div>
            <p class="about-section-subheading">${t("about_gallery_subtitle")}</p>
          </div>

          <div class="about-gallery-wrapper">
            
            <!-- Top Row: Exactly 2 Meta Animated B&W Cards (1fr 1fr) -->
            <div class="about-gallery-top-row">
              <!-- Card 1 -->
              <div class="about-gallery-card gallery-card-top">
                <div class="meta-bw-canvas">
                  <div class="meta-orbit-ring meta-orbit-ring-1">
                    <div class="meta-orbit-dot"></div>
                  </div>
                  <div class="meta-icon-center anim-meta-float">
                    <div class="meta-icon-badge">
                      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 21h18"></path>
                        <path d="M5 21V7l7-4 7 4v14"></path>
                        <path d="M9 10h1"></path>
                        <path d="M14 10h1"></path>
                        <path d="M9 14h1"></path>
                        <path d="M14 14h1"></path>
                        <path d="M12 21v-4"></path>
                      </svg>
                    </div>
                  </div>
                </div>
                <div class="gallery-photo-overlay">
                  <span class="gallery-pill">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    Campus Commute • Everyday Life
                  </span>
                  <span class="gallery-caption">Connecting peers across academic corridors</span>
                </div>
              </div>

              <!-- Card 2 -->
              <div class="about-gallery-card gallery-card-top">
                <div class="meta-bw-canvas">
                  <div class="meta-orbit-ring meta-orbit-ring-1">
                    <div class="meta-orbit-dot"></div>
                  </div>
                  <div class="meta-icon-center anim-meta-pulse">
                    <div class="meta-icon-badge">
                      <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                        <circle cx="12" cy="11" r="3"></circle>
                        <path d="M12 8v0"></path>
                      </svg>
                    </div>
                  </div>
                </div>
                <div class="gallery-photo-overlay">
                  <span class="gallery-pill">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                    Safety First • 1:1 Helmets
                  </span>
                  <span class="gallery-caption">Verified campus motorcycle owners</span>
                </div>
              </div>
            </div>

            <!-- Bottom Row: Exactly 3 Meta Animated B&W Cards (1fr 1fr 1fr) -->
            <div class="about-gallery-bottom-row">
              <!-- Card 3 -->
              <div class="about-gallery-card gallery-card-bottom">
                <div class="meta-bw-canvas">
                  <div class="meta-orbit-ring meta-orbit-ring-1"></div>
                  <div class="meta-icon-center anim-meta-float">
                    <div class="meta-icon-badge" style="width: 76px; height: 76px;">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="18" cy="5" r="3"></circle>
                        <circle cx="6" cy="12" r="3"></circle>
                        <circle cx="18" cy="19" r="3"></circle>
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                      </svg>
                    </div>
                  </div>
                </div>
                <div class="gallery-photo-overlay">
                  <span class="gallery-pill">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
                    Peer Connection • Smart Routes
                  </span>
                  <span class="gallery-caption">Matching schedules and lecture timings</span>
                </div>
              </div>

              <!-- Card 4 -->
              <div class="about-gallery-card gallery-card-bottom">
                <div class="meta-bw-canvas">
                  <div class="meta-orbit-ring meta-orbit-ring-1"></div>
                  <div class="meta-icon-center anim-meta-pulse">
                    <div class="meta-icon-badge" style="width: 76px; height: 76px;">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="12" y1="1" x2="12" y2="23"></line>
                        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                      </svg>
                    </div>
                  </div>
                </div>
                <div class="gallery-photo-overlay">
                  <span class="gallery-pill">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="6" y1="12" x2="18" y2="12"></line></svg>
                    Fair Fare-Sharing • ~৳50–70
                  </span>
                  <span class="gallery-caption">Non-profit shared fuel offset</span>
                </div>
              </div>

              <!-- Card 5 -->
              <div class="about-gallery-card gallery-card-bottom">
                <div class="meta-bw-canvas">
                  <div class="meta-orbit-ring meta-orbit-ring-1"></div>
                  <div class="meta-icon-center anim-meta-float">
                    <div class="meta-icon-badge" style="width: 76px; height: 76px;">
                      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 14 10"></polyline>
                        <path d="M16 2l3 3-3 3"></path>
                      </svg>
                    </div>
                  </div>
                </div>
                <div class="gallery-photo-overlay">
                  <span class="gallery-pill">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    Everyday Mobility • On-Time Arrival
                  </span>
                  <span class="gallery-caption">Arrive on campus safely and reliably</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 7. NEW SECTION — WHY COMMUNITY MOBILITY MATTERS                    -->
      <!-- ================================================================== -->
      <section class="section about-why-section">
        <div class="container">
          
          <div class="about-section-header-center">
            <h2 class="about-section-heading">${t("about_why_title")}</h2>
            <div class="about-heading-subline center" aria-hidden="true"></div>
            <p class="about-section-subheading">${t("about_why_subtitle")}</p>
          </div>

          <div class="about-why-grid">
            
            <!-- Card 1: Verified Connections -->
            <div class="about-why-card">
              <div class="why-card-top-bar"></div>
              <div class="why-icon-wrap icon-teal">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <polyline points="16 11 18 13 22 9"></polyline>
                </svg>
              </div>
              <h3 class="why-card-title">${t("about_why_card1_title")}</h3>
              <p class="why-card-desc">${t("about_why_card1_desc")}</p>
              <div class="why-card-footer">
                <span class="why-footer-action">
                  <span>${t("why_card_action")}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </span>
              </div>
            </div>

            <!-- Card 2: Smarter Commutes -->
            <div class="about-why-card">
              <div class="why-card-top-bar"></div>
              <div class="why-icon-wrap icon-blue">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
                </svg>
              </div>
              <h3 class="why-card-title">${t("about_why_card2_title")}</h3>
              <p class="why-card-desc">${t("about_why_card2_desc")}</p>
              <div class="why-card-footer">
                <span class="why-footer-action">
                  <span>${t("why_card_action")}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </span>
              </div>
            </div>

            <!-- Card 3: Shared Mobility -->
            <div class="about-why-card">
              <div class="why-card-top-bar"></div>
              <div class="why-icon-wrap icon-emerald">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="6" cy="17" r="4"></circle>
                  <circle cx="18" cy="17" r="4"></circle>
                  <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                  <path d="M7 11h8"></path>
                </svg>
              </div>
              <h3 class="why-card-title">${t("about_why_card3_title")}</h3>
              <p class="why-card-desc">${t("about_why_card3_desc")}</p>
              <div class="why-card-footer">
                <span class="why-footer-action">
                  <span>${t("why_card_action")}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </span>
              </div>
            </div>

            <!-- Card 4: Growing Campus Network -->
            <div class="about-why-card">
              <div class="why-card-top-bar"></div>
              <div class="why-icon-wrap icon-indigo">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                </svg>
              </div>
              <h3 class="why-card-title">${t("about_why_card4_title")}</h3>
              <p class="why-card-desc">${t("about_why_card4_desc")}</p>
              <div class="why-card-footer">
                <span class="why-footer-action">
                  <span>${t("why_card_action")}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </span>
              </div>
            </div>

          </div>

        </div>
      </section>

        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 8. PLATFORM JOURNEY & MILESTONES                                   -->
      <!-- ================================================================== -->
      <section class="section about-roadmap-section">
        <div class="container">
          
          <div class="about-section-header-center">
            <h2 class="about-section-heading">${t("about_roadmap_title")}</h2>
            <div class="about-heading-subline center" aria-hidden="true"></div>
            <p class="about-section-subheading">${t("about_roadmap_subtitle")}</p>
          </div>

          <div class="about-roadmap-track">
            
            <!-- Phase 1 -->
            <div class="roadmap-step-item">
              <div class="step-marker-col">
                <div class="step-marker-node" aria-hidden="true">
                  <span class="node-inner-dot"></span>
                </div>
                <div class="step-connector-line"></div>
              </div>
              <div class="step-card">
                <div class="step-card-top-bar" aria-hidden="true"></div>
                <span class="step-phase-badge">Phase 1</span>
                <h4 class="step-title">Campus Foundation & Architecture</h4>
                <p class="step-desc">Core relational schema, verified multi-tenant telemetry, responsive UI design system, and isolated university tenant partitions.</p>
              </div>
            </div>

            <!-- Phase 2 -->
            <div class="roadmap-step-item">
              <div class="step-marker-col">
                <div class="step-marker-node" aria-hidden="true">
                  <span class="node-inner-dot"></span>
                </div>
                <div class="step-connector-line"></div>
              </div>
              <div class="step-card">
                <div class="step-card-top-bar" aria-hidden="true"></div>
                <span class="step-phase-badge">Phase 2</span>
                <h4 class="step-title">Identity & Peer Ride Platform</h4>
                <p class="step-desc">Institutional email authentication, vehicle and rider vetting, peer corridor matching, and 1:1 capacity ride requests.</p>
              </div>
            </div>

            <!-- Phase 3 -->
            <div class="roadmap-step-item">
              <div class="step-marker-col">
                <div class="step-marker-node" aria-hidden="true">
                  <span class="node-inner-dot"></span>
                </div>
                <div class="step-connector-line"></div>
              </div>
              <div class="step-card">
                <div class="step-card-top-bar" aria-hidden="true"></div>
                <span class="step-phase-badge">Phase 3</span>
                <h4 class="step-title">Corridor Automation & Safety Telemetry</h4>
                <p class="step-desc">Automated timetable clustering, in-ride emergency broadcasts, real-time trip state machines, and campus corridor telemetry.</p>
              </div>
            </div>

            <!-- Phase 4 -->
            <div class="roadmap-step-item">
              <div class="step-marker-col">
                <div class="step-marker-node" aria-hidden="true">
                  <span class="node-inner-dot"></span>
                </div>
              </div>
              <div class="step-card">
                <div class="step-card-top-bar" aria-hidden="true"></div>
                <span class="step-phase-badge">Phase 4</span>
                <h4 class="step-title">Nationwide Campus Network</h4>
                <p class="step-desc">Extending verified student peer mobility across public and private university corridors in Dhaka, Chittagong, and regional hubs.</p>
              </div>
            </div>

          </div>

        </div>
      </section>

        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 9. ARCHITECTURE & DEVELOPMENT PHILOSOPHY (PHASE-BY-PHASE DESIGN)   -->
      <!-- ================================================================== -->
      <section class="section about-architecture-section">
        <div class="container">
          
          <div class="about-section-header-center">
            <h2 class="about-section-heading">${t("about_eng_title")}</h2>
            <div class="about-heading-subline center" aria-hidden="true"></div>
            <p class="about-section-subheading">${t("about_eng_desc")}</p>
          </div>

          <div class="about-architecture-grid">
            
            <!-- Phase 1 Card -->
            <div class="about-arch-card">
              <div class="arch-card-top-bar bar-teal" aria-hidden="true"></div>
              <div class="arch-badge-row">
                <span class="arch-status-pill pill-teal">${t("about_phase1_badge")}</span>
                <span class="arch-version-tag">Core Foundation</span>
              </div>
              <h3 class="arch-card-title">${t("about_phase1_title")}</h3>
              <p class="arch-card-desc">${t("about_phase1_desc")}</p>
              
              <div class="arch-tech-tags">
                <span class="tech-tag">Python FastAPI</span>
                <span class="tech-tag">SQLAlchemy</span>
                <span class="tech-tag">Modular SPA</span>
                <span class="tech-tag">SQLite / PG</span>
              </div>
            </div>

            <!-- Phase 2 Card -->
            <div class="about-arch-card">
              <div class="arch-card-top-bar bar-blue" aria-hidden="true"></div>
              <div class="arch-badge-row">
                <span class="arch-status-pill pill-blue">${t("about_phase2_badge")}</span>
                <span class="arch-version-tag">Active Engine</span>
              </div>
              <h3 class="arch-card-title">${t("about_phase2_title")}</h3>
              <p class="arch-card-desc">${t("about_phase2_desc")}</p>
              
              <div class="arch-tech-tags">
                <span class="tech-tag">JWT Auth</span>
                <span class="tech-tag">Institutional Email</span>
                <span class="tech-tag">Rider Vetting</span>
                <span class="tech-tag">Trip Lifecycle</span>
              </div>
            </div>

            <!-- Phase 3 Card -->
            <div class="about-arch-card">
              <div class="arch-card-top-bar bar-emerald" aria-hidden="true"></div>
              <div class="arch-badge-row">
                <span class="arch-status-pill pill-emerald">${t("about_phase3_badge")}</span>
                <span class="arch-version-tag">Scale & Telemetry</span>
              </div>
              <h3 class="arch-card-title">${t("about_phase3_title")}</h3>
              <p class="arch-card-desc">${t("about_phase3_desc")}</p>
              
              <div class="arch-tech-tags">
                <span class="tech-tag">Corridor GPS</span>
                <span class="tech-tag">Safety Telemetry</span>
                <span class="tech-tag">Multi-Tenant Federation</span>
                <span class="tech-tag">WebSockets</span>
              </div>
            </div>

          </div>

        </div>
      </section>

        </div>
      </section>

      <!-- ================================================================== -->
      <!-- 10. PREMIUM FINAL CALL TO ACTION SECTION                           -->
      <!-- ================================================================== -->
      <section class="section about-final-cta-section text-center" aria-label="Join Varsity Chaka">
        <div class="about-cta-bg-shape cta-shape-1" aria-hidden="true"></div>
        <div class="about-cta-bg-shape cta-shape-2" aria-hidden="true"></div>
        
        <div class="container about-cta-container">
          <div class="about-final-cta-card">
            <span class="badge about-cta-pill-badge">Get Started Today</span>
            
            <h2 class="about-final-cta-title">${t("about_cta_title")}</h2>
            
            <p class="about-final-cta-desc">
              ${t("about_cta_desc")}
            </p>

            <div class="about-final-cta-actions">
              <a href="#/register" class="about-cta-btn-primary">
                <span>${t("about_cta_start")}</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </a>
              <a href="#/how-it-works" class="about-cta-btn-secondary">
                ${t("about_cta_learn")}
              </a>
            </div>
          </div>
        </div>
      </section>

    </div>
  `;
}
