/**
 * Contact Page View
 * Frontend contact form with validation and campus support details
 */
export function renderContactPage() {
  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">Get in Touch</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">Campus Support & Inquiries</h1>
        <p style="font-size: 1.15rem;">
          Have questions about the pilot launch, student verification, or campus routes? Our campus coordination team is here to assist.
        </p>
      </div>
    </section>

    <!-- CONTENT & FORM -->
    <section class="section">
      <div class="container">
        <div class="grid grid-2" style="gap: 4rem;">
          
          <!-- Contact Information & Campus Hubs -->
          <div>
            <span class="badge badge-accent">Direct Assistance</span>
            <h2 style="margin: 0.75rem 0 1.25rem 0;">We're Here on Campus</h2>
            <p style="margin-bottom: 2rem;">
              Varsity Chaka works directly with student communities. You can connect with our campus coordinators or reach out via our student support desk.
            </p>

            <div style="display: flex; flex-direction: column; gap: 1.75rem;">
              
              <!-- Hub 1 -->
              <div style="display: flex; gap: 1.25rem;">
                <div class="card-icon" style="margin-bottom: 0; min-width: 52px;">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                </div>
                <div>
                  <h3 style="font-size: 1.1rem; margin-bottom: 0.25rem;">DIU Daffodil Smart City Hub</h3>
                  <p style="font-size: 0.92rem; margin-bottom: 0.2rem;">Ashulia, Birulia, Savar, Dhaka</p>
                  <span style="font-size: 0.85rem; color: var(--primary); font-weight: 600;">Student Affairs & Innovation Zone</span>
                </div>
              </div>

              <!-- Hub 2 -->
              <div style="display: flex; gap: 1.25rem;">
                <div class="card-icon" style="margin-bottom: 0; min-width: 52px;">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                </div>
                <div>
                  <h3 style="font-size: 1.1rem; margin-bottom: 0.25rem;">DIU Dhanmondi Campus Hub</h3>
                  <p style="font-size: 0.92rem; margin-bottom: 0.2rem;">Sobhanbag / Shukrabad, Dhanmondi, Dhaka</p>
                  <span style="font-size: 0.85rem; color: var(--primary); font-weight: 600;">Information Desk & Transit Help</span>
                </div>
              </div>

              <!-- Email & Response -->
              <div style="display: flex; gap: 1.25rem;">
                <div class="card-icon" style="margin-bottom: 0; min-width: 52px;">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                </div>
                <div>
                  <h3 style="font-size: 1.1rem; margin-bottom: 0.25rem;">Electronic Support Desk</h3>
                  <p style="font-size: 0.92rem; margin-bottom: 0.2rem;">support@varsitychaka.com</p>
                  <span style="font-size: 0.85rem; color: var(--text-light);">Response window: Typically within 24 hours</span>
                </div>
              </div>

            </div>
          </div>

          <!-- Contact Form Card -->
          <div class="card" style="padding: 2.5rem;">
            <h3 style="margin-bottom: 0.5rem;">Send a Message</h3>
            <p style="font-size: 0.92rem; margin-bottom: 1.5rem;">Fill out the form below and our campus team will get back to you.</p>

            <form id="contact-form" novalidate>
              <div class="form-group">
                <label class="form-label" for="contact-name">Full Name <span style="color: var(--danger);">*</span></label>
                <input type="text" id="contact-name" class="form-control" placeholder="e.g. Tanvir Ahmed" required />
                <div class="form-feedback error" id="name-error" style="display: none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-email">University Email <span style="color: var(--danger);">*</span></label>
                <input type="email" id="contact-email" class="form-control" placeholder="tanvir.cse@diu.edu.bd" required />
                <div class="form-feedback error" id="email-error" style="display: none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-role">Role / Campus Affiliation</label>
                <select id="contact-role" class="form-control">
                  <option value="student">DIU Student</option>
                  <option value="faculty">Faculty / Teacher</option>
                  <option value="staff">Administrative Staff</option>
                  <option value="other_uni">Student from Another University</option>
                  <option value="other">General Inquirer</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-subject">Subject <span style="color: var(--danger);">*</span></label>
                <input type="text" id="contact-subject" class="form-control" placeholder="e.g. Inquiry about Mirpur-Ashulia route" required />
                <div class="form-feedback error" id="subject-error" style="display: none;"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="contact-message">Message <span style="color: var(--danger);">*</span></label>
                <textarea id="contact-message" class="form-control" placeholder="Please write your question or feedback..." required></textarea>
                <div class="form-feedback error" id="message-error" style="display: none;"></div>
              </div>

              <button type="submit" class="btn btn-primary" style="width: 100%;">
                <span>Submit Message</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>

              <div id="contact-success" class="form-feedback success" style="display: none; font-size: 0.95rem; margin-top: 1rem; text-align: center; padding: 0.75rem; background-color: var(--success-bg); border-radius: var(--radius-sm);"></div>
            </form>
          </div>

        </div>
      </div>
    </section>
  `;
}

export function initContactEvents() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("contact-name");
    const email = document.getElementById("contact-email");
    const subject = document.getElementById("contact-subject");
    const message = document.getElementById("contact-message");
    const successBox = document.getElementById("contact-success");

    let hasError = false;

    // Reset error messages
    document.querySelectorAll(".form-feedback.error").forEach((el) => {
      el.style.display = "none";
      el.textContent = "";
    });

    if (!name.value.trim()) {
      showError("name-error", "Please provide your full name.");
      hasError = true;
    }

    if (!email.value.trim() || !email.value.includes("@") || !email.value.includes(".")) {
      showError("email-error", "Please enter a valid email address (preferably your university address).");
      hasError = true;
    }

    if (!subject.value.trim()) {
      showError("subject-error", "Please enter a subject.");
      hasError = true;
    }

    if (!message.value.trim() || message.value.trim().length < 10) {
      showError("message-error", "Please write a message of at least 10 characters.");
      hasError = true;
    }

    if (hasError) return;

    // Show simulated success feedback
    if (successBox) {
      successBox.textContent = `Thank you, ${name.value.trim()}! Your message has been received. Our campus support desk will reply to ${email.value.trim()} shortly.`;
      successBox.style.display = "block";
    }

    form.reset();
  });

  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = msg;
      el.style.display = "block";
    }
  }
}

