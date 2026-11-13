/**
 * Home Page View
 */
export function renderHomePage() {
  return `
    <!-- HERO SECTION -->
    <section class="hero-section">
      <div class="container">
        <div class="hero-grid">
          <!-- Left Column: Value Proposition & CTAs -->
          <div class="hero-content">
            <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
              <span class="badge badge-primary">University Mobility Revolution</span>
              <span class="badge badge-accent">First Tenant: DIU Ashulia & Dhanmondi</span>
            </div>

            <h1>
              Safe, Student-Only <span class="text-gradient">Motorcycle Ride-Sharing</span>
            </h1>

            <p class="hero-subtitle">
              Varsity Chaka connects verified university students heading in the same direction. 
              Share an empty motorcycle seat, split fuel expenses fairly, and cut commute stress between campus and home.
            </p>

            <div class="hero-ctas">
              <a href="#/register" class="btn btn-primary btn-lg">
                <span>Get Started</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </a>
              <a href="#/how-it-works" class="btn btn-outline btn-lg">How It Works</a>
            </div>

            <!-- Trust Metrics / Badges -->
            <div style="display: flex; gap: 2rem; align-items: center; flex-wrap: wrap; pt-2;">
              <div>
                <div style="font-size: 1.5rem; font-weight: 800; color: var(--secondary);" id="hero-uni-count">1 Campus</div>
                <div style="font-size: 0.85rem; color: var(--text-light);">DIU Verified Launch</div>
              </div>
              <div style="width: 1px; height: 35px; background: var(--border-subtle);"></div>
              <div>
                <div style="font-size: 1.5rem; font-weight: 800; color: var(--primary);">1 : 1 Only</div>
                <div style="font-size: 0.85rem; color: var(--text-light);">1 Rider + 1 Student Seat</div>
              </div>
              <div style="width: 1px; height: 35px; background: var(--border-subtle);"></div>
              <div>
                <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent);">50-60%</div>
                <div style="font-size: 0.85rem; color: var(--text-light);">Commute Cost Saved</div>
              </div>
            </div>
          </div>

          <!-- Right Column: Interactive Route Simulation Card -->
          <div class="hero-card-preview">
            <div class="mockup-header">
              <div>
                <div style="font-weight: 700; font-size: 0.95rem; color: var(--text-main);">Daily Campus Commute</div>
                <div style="font-size: 0.8rem; color: var(--text-light);">Active DIU Student Match Example</div>
              </div>
              <span class="badge badge-live">Verified Peer</span>
            </div>

            <div class="mockup-route">
              <div class="route-stop">
                <div style="font-size: 0.78rem; text-transform: uppercase; font-weight: 700; color: var(--primary);">Pickup Point</div>
                <div style="font-weight: 700; color: var(--text-main); font-size: 1.05rem;">Mirpur 10 / Dhanmondi 27</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">Departs: 07:45 AM</div>
              </div>

              <div class="route-stop destination">
                <div style="font-size: 0.78rem; text-transform: uppercase; font-weight: 700; color: var(--accent);">Campus Destination</div>
                <div style="font-weight: 700; color: var(--text-main); font-size: 1.05rem;">DIU Daffodil Smart City (Ashulia)</div>
                <div style="font-size: 0.85rem; color: var(--text-muted);">Arrives before: 08:30 AM</div>
              </div>
            </div>

            <div style="margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px dashed var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="font-size: 0.8rem; color: var(--text-light);">Shared Fuel Contribution</div>
                <div style="font-size: 1.25rem; font-weight: 800; color: var(--primary);">~ 60 BDT <span style="font-size: 0.75rem; font-weight: 500; color: var(--text-muted);">/ seat</span></div>
              </div>
              <button class="btn btn-secondary btn-sm" data-open-phase2-modal>Seat Match</button>
            </div>

            <div style="margin-top: 1rem; font-size: 0.78rem; color: var(--text-light); text-align: center;">
              Only verified Daffodil International University students with valid IDs can confirm rides.
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- KEY BENEFITS SECTION -->
    <section class="section">
      <div class="container">
        <div class="text-center" style="max-width: 650px; margin: 0 auto 3.5rem auto;">
          <span class="badge badge-primary">Why Varsity Chaka</span>
          <h2 style="margin: 0.75rem 0 1rem 0;">Built Exclusively for Campus Mobility</h2>
          <p>
            Unlike commercial ride-hailing apps, Varsity Chaka is tailored for university students who commute along common routes every day.
          </p>
        </div>

        <div class="grid grid-4">
          <!-- Card 1 -->
          <div class="card">
            <div class="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
            </div>
            <h3 class="card-title">Equitable Cost-Sharing</h3>
            <p style="font-size: 0.95rem;">
              Not a profit-driven taxi service. Students fairly split actual fuel expenses, keeping daily travel affordable for both riders and pillions.
            </p>
          </div>

          <!-- Card 2 -->
          <div class="card">
            <div class="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </div>
            <h3 class="card-title">100% University Verified</h3>
            <p style="font-size: 0.95rem;">
              Every user must register with an active institutional email (@diu.edu.bd) and provide their student ID card. Zero unknown strangers.
            </p>
          </div>

          <!-- Card 3 -->
          <div class="card">
            <div class="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </div>
            <h3 class="card-title">Bypass Highway Traffic</h3>
            <p style="font-size: 0.95rem;">
              Avoid crowded university shuttle queues and heavy highway bus delays. Reach morning classes and exams comfortably on time.
            </p>
          </div>

          <!-- Card 4 -->
          <div class="card">
            <div class="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
              </svg>
            </div>
            <h3 class="card-title">Greener Campus Footprint</h3>
            <p style="font-size: 0.95rem;">
              Filling empty motorcycle seats already on the road reduces redundant single-rider trips, congestion, and campus parking load.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- HOW IT WORKS PREVIEW -->
    <section class="section section-muted">
      <div class="container">
        <div class="text-center" style="max-width: 650px; margin: 0 auto 3.5rem auto;">
          <span class="badge badge-accent">Simple 5-Step Flow</span>
          <h2 style="margin: 0.75rem 0 1rem 0;">How Varsity Chaka Operates</h2>
          <p>
            Designed for convenience between students travelling between campus gates and nearby neighborhoods.
          </p>
        </div>

        <div class="grid grid-3">
          <div class="step-card">
            <div class="step-number">01</div>
            <h3 style="font-size: 1.2rem; margin-bottom: 0.5rem;">Join with DIU Credentials</h3>
            <p style="font-size: 0.92rem;">
              Students and campus community members sign up with their active <code>@diu.edu.bd</code> university email and student identity.
            </p>
          </div>

          <div class="step-card">
            <div class="step-number">02</div>
            <h3 style="font-size: 1.2rem; margin-bottom: 0.5rem;">Offer or Search Seat</h3>
            <p style="font-size: 0.92rem;">
              A student rider posts their routine commute schedule. A fellow student searches for an empty seat matching that exact path.
            </p>
          </div>

          <div class="step-card">
            <div class="step-number">03</div>
            <h3 style="font-size: 1.2rem; margin-bottom: 0.5rem;">Confirm, Ride & Split</h3>
            <p style="font-size: 0.92rem;">
              Both students confirm, meet with helmets at the pickup point, ride safely to campus, and share fuel cost.
            </p>
          </div>
        </div>

        <div style="text-align: center; margin-top: 2.5rem;">
          <a href="#/how-it-works" class="btn btn-outline">Explore Complete Step-by-Step Guide &rarr;</a>
        </div>
      </div>
    </section>

    <!-- LAUNCH TENANT SPOTLIGHT -->
    <section class="section">
      <div class="container">
        <div style="background: linear-gradient(135deg, #042f2e 0%, #0f172a 100%); border-radius: var(--radius-xl); padding: 3.5rem 2.5rem; color: #fff; position: relative; overflow: hidden;">
          <div style="max-width: 680px; position: relative; z-index: 2;">
            <div style="display: inline-flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
              <span class="badge" style="background-color: #16a34a; color: #fff;">Launch University Tenant</span>
            </div>
            <h2 style="color: #fff; margin-bottom: 1rem;">Daffodil International University (DIU)</h2>
            <p style="color: #cbd5e1; font-size: 1.1rem; margin-bottom: 1.75rem;">
              Varsity Chaka debuts exclusively for DIU students travelling between the Daffodil Smart City (Ashulia) main campus, Dhanmondi campus, Mirpur, Uttara, and Gazipur commuter corridors.
            </p>
            <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
              <a href="#/universities" class="btn btn-primary">View DIU Campus Routes & Details</a>
              <a href="#/universities#request" class="btn btn-outline" style="color: #fff; border-color: rgba(255,255,255,0.3);">Request Another University</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ PREVIEW -->
    <section class="section section-muted">
      <div class="container">
        <div class="text-center" style="max-width: 650px; margin: 0 auto 3rem auto;">
          <span class="badge badge-primary">Quick Answers</span>
          <h2 style="margin: 0.75rem 0 1rem 0;">Frequently Asked Questions</h2>
          <p>Everything you need to know about our student-first mobility model.</p>
        </div>

        <div class="accordion" id="home-faq-accordion">
          <!-- Item 1 -->
          <div class="accordion-item active">
            <button class="accordion-header">
              <span>Is Varsity Chaka a commercial ride-hailing app like Pathao or Uber?</span>
              <span class="accordion-icon">&#9662;</span>
            </button>
            <div class="accordion-body">
              No. Varsity Chaka is strictly a non-commercial, university-exclusive mobility optimization and cost-sharing platform. Riders are fellow students already making the commute to campus who offer their single spare pillion seat to cover fuel costs, not commercial drivers seeking full-time income.
            </div>
          </div>

          <!-- Item 2 -->
          <div class="accordion-item">
            <button class="accordion-header">
              <span>Who is eligible to join and use the service?</span>
              <span class="accordion-icon">&#9662;</span>
            </button>
            <div class="accordion-body">
              Only verified university students, faculty, and administrative staff with valid university email accounts (currently launching with @diu.edu.bd) and active university ID cards.
            </div>
          </div>

          <!-- Item 3 -->
          <div class="accordion-item">
            <button class="accordion-header">
              <span>What is the rule regarding helmets and passenger limit?</span>
              <span class="accordion-icon">&#9662;</span>
            </button>
            <div class="accordion-body">
              Safety is non-negotiable. Every ride is strictly limited to 1 rider and 1 passenger (no overloading). Both the rider and the passenger must wear certified motorcycle helmets at all times during the journey.
            </div>
          </div>
        </div>

        <div style="text-align: center; margin-top: 2.5rem;">
          <a href="#/faq" class="btn btn-outline">Read All Frequently Asked Questions &rarr;</a>
        </div>
      </div>
    </section>

    <!-- FINAL CALL TO ACTION -->
    <section class="section text-center">
      <div class="container" style="max-width: 720px;">
        <span class="badge badge-accent">Join the Movement</span>
        <h2 style="margin: 1rem 0 1.25rem 0;">Ready for Smarter Campus Commuting?</h2>
        <p style="margin-bottom: 2rem;">
          Be part of the pioneer community at Daffodil International University. Connect with campus peers, share the road responsibly, and reduce your commute costs.
        </p>
        <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
          <a href="#/register" class="btn btn-primary btn-lg">Register with DIU Email</a>
          <a href="#/safety" class="btn btn-outline btn-lg">Review Safety Charter</a>
        </div>
      </div>
    </section>
  `;
}

