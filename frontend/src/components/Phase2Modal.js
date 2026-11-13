/**
 * Phase 2 Preview & Roadmap Modal Component
 * Used for Login and Get Started buttons in Phase 1.
 */
export function renderPhase2Modal() {
  return `
    <div id="phase2-modal" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-content">
        <button id="modal-close-btn" class="modal-close" aria-label="Close dialog">&times;</button>
        
        <div style="display: inline-flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;">
          <span class="badge badge-accent">Phase 1 Preview Mode</span>
        </div>

        <h3 id="modal-title" style="margin-bottom: 0.75rem;">Authentication & Live Matching Coming in Phase 2</h3>
        
        <p style="font-size: 0.95rem; margin-bottom: 1.25rem;">
          Varsity Chaka is currently in <strong>Phase 1: Public Website & Architecture Foundation</strong>. 
          To ensure genuine safety and compliance, authentication requires verified university domain credentials (e.g., <code>@diu.edu.bd</code>) and rider license auditing.
        </p>

        <div style="background-color: var(--bg-subtle); border-radius: var(--radius-md); padding: 1.25rem; margin-bottom: 1.5rem; border-left: 4px solid var(--primary);">
          <div style="font-weight: 700; font-size: 0.9rem; color: var(--text-main); margin-bottom: 0.35rem;">What's Arriving in Phase 2:</div>
          <ul style="font-size: 0.85rem; color: var(--text-muted); padding-left: 1.2rem; line-height: 1.6;">
            <li>DIU Student & Faculty Single Sign-On (SSO / OTP)</li>
            <li>Motorcycle Rider Registration & Document Verification</li>
            <li>Campus Route Creation (e.g., Ashulia DSC &lt;-&gt; Mirpur/Dhanmondi)</li>
            <li>Instant Peer Seat Matching & Cost-Sharing Calculator</li>
          </ul>
        </div>

        <form id="waitlist-form" style="display: flex; flex-direction: column; gap: 0.75rem;">
          <label for="waitlist-email" style="font-size: 0.85rem; font-weight: 600; color: var(--text-main);">
            Want early access when Phase 2 launches?
          </label>
          <div style="display: flex; gap: 0.5rem;">
            <input 
              type="email" 
              id="waitlist-email" 
              class="form-control" 
              placeholder="student@diu.edu.bd" 
              required 
              style="font-size: 0.9rem;"
            />
            <button type="submit" class="btn btn-primary btn-sm" style="white-space: nowrap;">Notify Me</button>
          </div>
          <div id="waitlist-feedback" class="form-feedback" style="display: none;"></div>
        </form>

        <div style="margin-top: 1.5rem; text-align: center;">
          <button id="modal-dismiss-btn" class="btn btn-outline btn-sm" style="width: 100%;">Return to Website</button>
        </div>
      </div>
    </div>
  `;
}

export function initPhase2ModalEvents() {
  const modal = document.getElementById("phase2-modal");
  const closeBtn = document.getElementById("modal-close-btn");
  const dismissBtn = document.getElementById("modal-dismiss-btn");
  const form = document.getElementById("waitlist-form");
  const feedback = document.getElementById("waitlist-feedback");

  function openModal() {
    if (modal) modal.classList.add("active");
  }

  function closeModal() {
    if (modal) {
      modal.classList.remove("active");
      if (feedback) feedback.style.display = "none";
    }
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (dismissBtn) dismissBtn.addEventListener("click", closeModal);

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // Bind trigger buttons for login and get started
  document.querySelectorAll("[data-open-phase2-modal]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openModal();
    });
  });

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("waitlist-email");
      const val = emailInput ? emailInput.value.trim().toLowerCase() : "";

      if (!val.includes("@") || !val.includes(".")) {
        if (feedback) {
          feedback.textContent = "Please enter a valid university email address.";
          feedback.className = "form-feedback error";
          feedback.style.display = "block";
        }
        return;
      }

      if (feedback) {
        feedback.textContent = `Thank you! We will notify ${val} as soon as Phase 2 rider & passenger onboarding opens.`;
        feedback.className = "form-feedback success";
        feedback.style.display = "block";
      }
      if (emailInput) emailInput.value = "";
    });
  }
}

