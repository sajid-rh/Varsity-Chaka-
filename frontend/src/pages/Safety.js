/**
 * Safety & Community Standards Page View
 */
export function renderSafetyPage() {
  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">Trust & Well-Being</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">Student Safety and Community Charter</h1>
        <p style="font-size: 1.15rem;">
          Safety is the cornerstone of Varsity Chaka. By restricting access to verified university peers and enforcing strict motorcycle guidelines, we foster a culture of accountability.
        </p>
      </div>
    </section>

    <!-- CORE SAFETY PRINCIPLES -->
    <section class="section">
      <div class="container">
        <div class="grid grid-3">
          
          <!-- Pillar 1 -->
          <div class="card">
            <div class="card-icon" style="background-color: var(--primary-light); color: var(--primary);">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              </svg>
            </div>
            <h3 class="card-title">Institutional Identity</h3>
            <p style="font-size: 0.95rem;">
              Unlike public ride apps where any stranger can drive, every Varsity Chaka participant belongs to the recognized university community. Accounts require active institutional emails (@diu.edu.bd) and student identification.
            </p>
          </div>

          <!-- Pillar 2 -->
          <div class="card">
            <div class="card-icon" style="background-color: var(--accent-light); color: #b45309;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <h3 class="card-title">Strict 1:1 Passenger Limit</h3>
            <p style="font-size: 0.95rem;">
              Overcrowding on motorcycles is strictly prohibited. Exactly one student passenger is permitted per ride. Drivers who carry multiple pillions are permanently banned.
            </p>
          </div>

          <!-- Pillar 3 -->
          <div class="card">
            <div class="card-icon" style="background-color: #ecfdf5; color: #059669;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              </svg>
            </div>
            <h3 class="card-title">Mandatory Helmet Standard</h3>
            <p style="font-size: 0.95rem;">
              Both rider and passenger must wear certified protective helmets throughout the journey. Passengers are urged to decline any ride if a safe helmet is not available.
            </p>
          </div>

        </div>
      </div>
    </section>

    <!-- VERIFICATION PROCESS & ACCOUNTABILITY -->
    <section class="section section-muted">
      <div class="container">
        <div class="grid grid-2" style="align-items: center; gap: 4rem;">
          <div>
            <span class="badge badge-accent">Vetting Architecture</span>
            <h2 style="margin: 0.75rem 0 1.25rem 0;">Rigorous Verification System</h2>
            <p style="margin-bottom: 1.25rem;">
              To become an approved rider offering a seat on Varsity Chaka, student owners undergo an administrative vetting check during registration:
            </p>

            <ul style="display: flex; flex-direction: column; gap: 0.85rem; padding-left: 1.25rem; color: var(--text-muted); font-size: 0.95rem;">
              <li><strong>University Student Status:</strong> Cross-referenced with the university registry.</li>
              <li><strong>Government Driving License:</strong> Valid BRTA-issued motorcycle driving license.</li>
              <li><strong>Motorcycle Registration:</strong> Valid BRTA blue book / digital registration card.</li>
              <li><strong>Vehicle Fitness:</strong> Confirmation of working headlights, brakes, and rearview mirrors.</li>
            </ul>
          </div>

          <div class="card" style="padding: 2.5rem; background-color: var(--bg-card);">
            <h3 style="margin-bottom: 1.25rem; color: var(--secondary);">Reporting & Disciplinary Policy</h3>
            <p style="font-size: 0.95rem; margin-bottom: 1.25rem;">
              Varsity Chaka maintains zero tolerance for unsafe driving, harassment, or violations of university codes of conduct.
            </p>

            <div style="display: flex; flex-direction: column; gap: 1rem;">
              <div style="border-left: 3px solid var(--danger); padding-left: 1rem;">
                <div style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">Immediate Reporting</div>
                <div style="font-size: 0.88rem; color: var(--text-muted);">Students can flag any ride incident directly through campus coordinators or the contact desk.</div>
              </div>

              <div style="border-left: 3px solid var(--danger); padding-left: 1rem;">
                <div style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">Instant Account Suspension</div>
                <div style="font-size: 0.88rem; color: var(--text-muted);">Accounts with verified safety infractions are blocked instantly across all university tenant portals.</div>
              </div>

              <div style="border-left: 3px solid var(--primary); padding-left: 1rem;">
                <div style="font-weight: 700; color: var(--text-main); font-size: 0.95rem;">University Coordination</div>
                <div style="font-size: 0.88rem; color: var(--text-muted);">Severe misconduct may be referred directly to the university's Proctorial Office.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TRANSPARENT ROADMAP NOTE -->
    <section class="section text-center">
      <div class="container" style="max-width: 780px;">
        <span class="badge badge-primary">Transparency Disclosure</span>
        <h2 style="margin: 1rem 0 1rem 0;">Phase 1 Operational Transparency</h2>
        <p style="margin-bottom: 2rem;">
          In accordance with our phased engineering standards, automated live telemetry and in-app SOS buttons are scheduled for subsequent system phases. In Phase 1, we establish our safety guidelines, database structures, and campus partner verification protocols.
        </p>
        <a href="#/how-it-works" class="btn btn-outline">Review How It Works Flow</a>
      </div>
    </section>
  `;
}

