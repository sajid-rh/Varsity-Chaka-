/**
 * How It Works Page View
 */
export function renderHowItWorksPage() {
  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-accent">Operational Blueprint</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">How Varsity Chaka Works</h1>
        <p style="font-size: 1.15rem;">
          A simple, transparent, 5-step peer-to-peer system created exclusively for university students to travel together safely.
        </p>
      </div>
    </section>

    <!-- 5-STEP RIDE-SHARING WORKFLOW -->
    <section class="section">
      <div class="container" style="max-width: 900px;">
        <div style="display: flex; flex-direction: column; gap: 2rem;">
          
          <!-- Step 1 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid var(--primary);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0;">Step 1</span>
              <span class="badge badge-primary">Identity Verification</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">Student Joins with University Identity</h3>
            <p style="margin-bottom: 0.75rem;">
              Both motorcycle owners and passengers sign up using their official university email address (e.g., <code>your.name@diu.edu.bd</code>). 
              Institutional email validation guarantees that every participant on the platform is an active member of the campus community.
            </p>
            <div style="background-color: var(--bg-subtle); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.88rem; color: var(--text-muted);">
              <strong>Phase 2 note:</strong> Single-sign-on verification ensures non-students and unknown external drivers cannot access the platform.
            </div>
          </div>

          <!-- Step 2 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid var(--primary);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0;">Step 2</span>
              <span class="badge badge-primary">Ride Posting</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">Verified Riders Offer an Available Seat</h3>
            <p style="margin-bottom: 0.75rem;">
              A student rider who is already riding their motorcycle from home to campus (or returning home from campus) posts their schedule. 
              The rider inputs the departure time, start location (e.g., Mirpur 1, Dhanmondi 27, Uttara), campus destination, and available pillion seat (strict maximum of 1 seat).
            </p>
            <div style="background-color: var(--bg-subtle); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.88rem; color: var(--text-muted);">
              <strong>Safety standard:</strong> Riders must upload a valid driving license and motorcycle registration papers during onboarding.
            </div>
          </div>

          <!-- Step 3 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid var(--primary);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0;">Step 3</span>
              <span class="badge badge-primary">Seat Discovery</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">Students Find Suitable Route Matches</h3>
            <p style="margin-bottom: 0.75rem;">
              Students seeking a ride filter available offers by university campus, corridor, and scheduled departure times. 
              Because both users are students traveling the identical campus corridor, pickup points are convenient local landmarks like bus stops or campus gates.
            </p>
          </div>

          <!-- Step 4 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid var(--accent);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0; color: var(--accent);">Step 4</span>
              <span class="badge badge-accent">Mutual Confirmation</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">Both Users Confirm the Ride</h3>
            <p style="margin-bottom: 0.75rem;">
              The passenger sends a match request, and the rider reviews the passenger's student profile before accepting. 
              Once confirmed, both students receive details of the meeting point, agreed departure window, and the pre-calculated fuel contribution.
            </p>
            <div style="background-color: var(--bg-subtle); padding: 0.75rem 1rem; border-radius: var(--radius-sm); font-size: 0.88rem; color: var(--text-muted);">
              <strong>Helmet Policy:</strong> Both the rider and passenger are required to wear helmets. If either party does not have a helmet, the ride must not proceed.
            </div>
          </div>

          <!-- Step 5 -->
          <div class="card" style="padding: 2.25rem; border-left: 6px solid #10b981;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
              <span class="step-number" style="margin-bottom: 0; color: #10b981;">Step 5</span>
              <span class="badge" style="background-color: #ecfdf5; color: #065f46;">Trip & Feedback</span>
            </div>
            <h3 style="margin-bottom: 0.75rem;">Complete the Trip & Share Feedback</h3>
            <p style="margin-bottom: 0.75rem;">
              After arriving safely at campus or the return destination, the passenger provides the agreed fuel cost contribution directly. 
              Both users submit quick peer reviews, reinforcing community safety and mutual accountability across campus.
            </p>
          </div>

        </div>
      </div>
    </section>

    <!-- COMPARISON TABLE: VARSITY CHAKA VS COMMERCIAL APPS -->
    <section class="section section-muted">
      <div class="container">
        <div class="text-center" style="max-width: 650px; margin: 0 auto 3rem auto;">
          <span class="badge badge-primary">Clear Distinction</span>
          <h2 style="margin: 0.75rem 0 1rem 0;">Varsity Chaka vs Commercial Ride-Hailing</h2>
          <p>Understanding why our peer-sharing model is fundamentally safer and more economical.</p>
        </div>

        <div style="background: var(--bg-card); border-radius: var(--radius-xl); border: 1px solid var(--border-subtle); overflow-x: auto; box-shadow: var(--shadow-md);">
          <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.95rem;">
            <thead>
              <tr style="background-color: var(--bg-subtle); border-bottom: 1.5px solid var(--border-subtle);">
                <th style="padding: 1.25rem 1.5rem; font-weight: 700; color: var(--text-main);">Feature</th>
                <th style="padding: 1.25rem 1.5rem; font-weight: 700; color: var(--primary);">Varsity Chaka</th>
                <th style="padding: 1.25rem 1.5rem; font-weight: 700; color: var(--text-light);">Commercial Apps (Uber/Pathao)</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">Community</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">100% University Verified Peers</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">General Public / Unvetted riders</td>
              </tr>
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">Pricing Model</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">Non-profit fuel cost share (e.g., ~50-80 BDT)</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">Commercial fares + surge pricing (~150-350 BDT)</td>
              </tr>
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">Commission</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">Zero middleman commission cut</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">20% to 30% platform commission taken</td>
              </tr>
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">Primary Intent</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">Commute optimization on pre-existing trips</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">Commercial gig income generation</td>
              </tr>
              <tr>
                <td style="padding: 1.25rem 1.5rem; font-weight: 600;">Campus Culture</td>
                <td style="padding: 1.25rem 1.5rem; color: #059669; font-weight: 600;">Fellow classmates building university networks</td>
                <td style="padding: 1.25rem 1.5rem; color: var(--text-muted);">Anonymous commercial transactions</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="section text-center">
      <div class="container" style="max-width: 680px;">
        <h2>Ready to Share the Journey?</h2>
        <p style="margin: 1rem 0 2rem 0;">
          Explore our safety guidelines and understand how we protect our student community.
        </p>
        <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
          <a href="#/safety" class="btn btn-primary btn-lg">Read Safety Guidelines</a>
          <a href="#/register" class="btn btn-outline btn-lg">Create Student Account</a>
        </div>
      </div>
    </section>
  `;
}

