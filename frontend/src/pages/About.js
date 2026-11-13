/**
 * About Page View
 */
export function renderAboutPage() {
  return `
    <!-- ABOUT HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">About the Platform</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">Empowering University Commuters Through Peer Mobility</h1>
        <p style="font-size: 1.15rem;">
          Varsity Chaka is a dedicated campus motorcycle ride-sharing initiative designed to turn thousands of empty motorcycle seats into affordable, safe, and community-driven transportation.
        </p>
      </div>
    </section>

    <!-- CORE MISSION & THE PROBLEM -->
    <section class="section">
      <div class="container">
        <div class="grid grid-2" style="align-items: center; gap: 4rem;">
          <div>
            <span class="badge badge-accent">The Challenge We Address</span>
            <h2 style="margin: 0.75rem 0 1.25rem 0;">The Daily Campus Commute Bottleneck</h2>
            <p style="margin-bottom: 1.25rem;">
              University students attending decentralized or suburban campuses—such as Daffodil Smart City (Ashulia)—face grueling daily commutes. Long bus queues, sudden highway transit delays, and escalating commercial ride-hailing fares burden students with both stress and financial strain.
            </p>
            <p style="margin-bottom: 1.25rem;">
              At the same time, hundreds of student motorcycle owners make the exact same journey every morning and evening with a completely empty pillion seat.
            </p>
            <p>
              <strong>Varsity Chaka bridges this exact gap:</strong> connecting student bike owners with campus peers traveling the same route, optimizing existing road capacity without adding commercial vehicles.
            </p>
          </div>

          <div style="background-color: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-xl); padding: 2.5rem; box-shadow: var(--shadow-md);">
            <h3 style="margin-bottom: 1.5rem; font-size: 1.35rem; color: var(--secondary);">Our Guiding Pillars</h3>
            
            <div style="display: flex; gap: 1.25rem; margin-bottom: 1.5rem;">
              <div style="font-weight: 800; color: var(--primary); font-size: 1.25rem;">01</div>
              <div>
                <h4 style="font-size: 1.05rem; margin-bottom: 0.25rem;">Non-Commercial Ethics</h4>
                <p style="font-size: 0.92rem;">Fares are pegged solely to shared fuel and maintenance costs—never surge pricing, corporate commission markups, or predatory gig models.</p>
              </div>
            </div>

            <div style="display: flex; gap: 1.25rem; margin-bottom: 1.5rem;">
              <div style="font-weight: 800; color: var(--primary); font-size: 1.25rem;">02</div>
              <div>
                <h4 style="font-size: 1.05rem; margin-bottom: 0.25rem;">Exclusively Verified Peers</h4>
                <p style="font-size: 0.92rem;">Every user belongs to the same recognized university community, verified by official email domains and verified student IDs.</p>
              </div>
            </div>

            <div style="display: flex; gap: 1.25rem;">
              <div style="font-weight: 800; color: var(--primary); font-size: 1.25rem;">03</div>
              <div>
                <h4 style="font-size: 1.05rem; margin-bottom: 0.25rem;">Multi-University Scalability</h4>
                <p style="font-size: 0.92rem;">While starting with Daffodil International University (DIU), our architectural foundation is multi-tenant from Day 1 to serve more campuses smoothly.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- MISSION STATEMENT BANNER -->
    <section class="section section-dark">
      <div class="container text-center" style="max-width: 820px;">
        <span class="badge" style="background-color: rgba(255,255,255,0.15); color: #2dd4bf;">Our Mission</span>
        <h2 style="margin: 1rem 0 1.25rem 0; font-size: 2.1rem;">
          "To make university commuting safe, collaborative, and affordable by uniting students through responsible peer mobility."
        </h2>
        <p style="font-size: 1.05rem; line-height: 1.7; opacity: 0.9;">
          We envision vibrant campuses where students never miss morning presentations due to transit gridlocks, where bike owners offset their fuel expenses legitimately, and where mutual trust flourishes across student bodies.
        </p>
      </div>
    </section>

    <!-- ARCHITECTURE & DEVELOPMENT PHILOSOPHY -->
    <section class="section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3.5rem auto;">
          <span class="badge badge-primary">Engineering Foundation</span>
          <h2 style="margin: 0.75rem 0 1rem 0;">Phase-by-Phase Robust Design</h2>
          <p>
            Varsity Chaka is engineered using clean Python FastAPI services, portable SQLAlchemy ORM, Alembic migrations, and modular frontend components.
          </p>
        </div>

        <div class="grid grid-3">
          <div class="card">
            <h3 class="card-title">Phase 1: Foundation (Current)</h3>
            <p style="font-size: 0.92rem; margin-bottom: 1rem;">
              Public platform, multi-tenant university data modeling, health check telemetry, responsive UI design system, and launch university seeding.
            </p>
            <span class="badge badge-live">Live & Operational</span>
          </div>

          <div class="card" style="opacity: 0.85;">
            <h3 class="card-title">Phase 2: Identity & Rides (Upcoming)</h3>
            <p style="font-size: 0.92rem; margin-bottom: 1rem;">
              Institutional email verification (@diu.edu.bd), driver document upload, route postings, seat discovery, and mutual confirmation.
            </p>
            <span class="badge badge-accent">In Development</span>
          </div>

          <div class="card" style="opacity: 0.7;">
            <h3 class="card-title">Future Phases: Scale</h3>
            <p style="font-size: 0.92rem; margin-bottom: 1rem;">
              Real-time route telemetry, automated emergency alerts, additional university tenant onboarding, and campus hub coordinators.
            </p>
            <span class="badge">Future Roadmap</span>
          </div>
        </div>
      </div>
    </section>
  `;
}

