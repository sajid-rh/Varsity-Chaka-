/**
 * Footer Component
 */
export function renderFooter() {
  return `
    <footer class="footer">
      <div class="container">
        <div class="footer-top">
          <!-- Col 1: Brand & Identity -->
          <div class="footer-brand">
            <div class="brand-logo" style="color: #fff; margin-bottom: 0.5rem;">
              <div class="brand-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="6" cy="17" r="4"></circle>
                  <circle cx="18" cy="17" r="4"></circle>
                  <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
                  <path d="M7 11h8"></path>
                </svg>
              </div>
              <div class="brand-text">Varsity<span style="color: #2dd4bf;">Chaka</span></div>
            </div>
            <p>
              The verified multi-university motorcycle ride-sharing and cost-sharing platform. Built for university students to share empty seats safely, save money, and simplify daily campus commutes.
            </p>
            <div style="margin-top: 1.25rem;">
              <span class="badge" style="background-color: rgba(13, 148, 136, 0.2); color: #2dd4bf; border: 1px solid rgba(45, 212, 191, 0.3);">
                Launch Tenant: Daffodil International University (DIU)
              </span>
            </div>
          </div>

          <!-- Col 2: Platform Links -->
          <div>
            <h4 class="footer-title">Platform</h4>
            <ul class="footer-links">
              <li><a href="#/">Home</a></li>
              <li><a href="#/about">About Us</a></li>
              <li><a href="#/how-it-works">How It Works</a></li>
              <li><a href="#/safety">Safety Guidelines</a></li>
              <li><a href="#/universities">Supported Universities</a></li>
            </ul>
          </div>

          <!-- Col 3: Student Community -->
          <div>
            <h4 class="footer-title">Community</h4>
            <ul class="footer-links">
              <li><a href="#/faq">Frequently Asked Questions</a></li>
              <li><a href="#/contact">Campus Contact & Help</a></li>
              <li><a href="#/universities#request">Request Your Campus</a></li>
              <li><a href="#" data-open-phase2-modal>Rider Application (Phase 2)</a></li>
              <li><a href="#" data-open-phase2-modal>Passenger Portal (Phase 2)</a></li>
            </ul>
          </div>

          <!-- Col 4: Principles & Compliance -->
          <div>
            <h4 class="footer-title">Principles</h4>
            <p style="font-size: 0.88rem; line-height: 1.6; margin-bottom: 0.75rem;">
              Varsity Chaka is a peer mobility optimization and cost-sharing system. It is <strong>NOT a commercial ride-hailing company</strong>.
            </p>
            <p style="font-size: 0.82rem; color: #64748b;">
              1 Bike = 1 Verified Student Rider + 1 Verified University Passenger. Mandatory helmets required.
            </p>
          </div>
        </div>

        <div class="footer-bottom">
          <div>
            &copy; ${new Date().getFullYear()} Varsity Chaka. Phase 1 Release & Architecture Foundation. All rights reserved.
          </div>
          <div style="display: flex; gap: 1.5rem; font-size: 0.85rem;">
            <span>DIU Smart City, Ashulia</span>
            <span>&bull;</span>
            <span>DIU Dhanmondi Campus</span>
            <span>&bull;</span>
            <span style="color: #2dd4bf;">FastAPI & SQLite / MySQL Ready</span>
          </div>
        </div>
      </div>
    </footer>
  `;
}

