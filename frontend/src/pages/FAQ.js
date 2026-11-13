/**
 * Frequently Asked Questions (FAQ) Page View
 */
export function renderFAQPage() {
  const faqs = [
    {
      category: "Platform Basics",
      items: [
        {
          q: "What is Varsity Chaka?",
          a: "Varsity Chaka is a multi-university motorcycle ride-sharing and cost-sharing platform exclusively for verified university students and campus personnel. It allows student motorcycle owners with empty pillion seats to share rides with fellow classmates traveling the same daily route, cutting costs and easing commute friction.",
        },
        {
          q: "Is this a commercial ride-hailing service like Uber or Pathao?",
          a: "No, absolutely not. Commercial services operate for corporate profit and professional driver income. Varsity Chaka is a mobility optimization and cost-sharing platform where verified student riders simply offset their actual fuel expenses with peers on trips they are already making to campus or home.",
        },
        {
          q: "Who can use the platform?",
          a: "Only verified university students, teachers, and university administrative staff who possess an active university email address (such as @diu.edu.bd for Daffodil International University) and a valid university ID card.",
        },
      ],
    },
    {
      category: "Verification & Safety",
      items: [
        {
          q: "How does student verification work?",
          a: "During registration, users verify their institutional email via secure one-time credentials. Additionally, riders offering seats must submit a valid BRTA motorcycle driving license, motorcycle registration certificate, and valid student ID card for administrative validation.",
        },
        {
          q: "How is passenger safety handled?",
          a: "Safety begins with 100% peer accountability: both rider and passenger are verified university members. Rides adhere to a strict 1-passenger maximum rule, and certified protective helmets are mandatory for both persons throughout the journey.",
        },
        {
          q: "What happens if a rider or passenger misbehaves?",
          a: "Varsity Chaka enforces a zero-tolerance policy against reckless driving, harassment, or violations of university disciplinary codes. Users can be reported immediately, resulting in account suspension and possible referral to the university's Proctorial Office.",
        },
      ],
    },
    {
      category: "Cost-Sharing & Ethics",
      items: [
        {
          q: "How does cost-sharing work?",
          a: "The platform suggests a fair, transparent fuel-cost contribution based strictly on the distance of the trip (typically 50 to 80 BDT for common routes like Mirpur/Dhanmondi to Ashulia DSC). This is not commercial profit—it simply offsets the rider's genuine fuel and maintenance expenses.",
        },
        {
          q: "Does Varsity Chaka take a commission from the ride?",
          a: "In our student-centric model, there are no extortionate commercial cuts. 100% of the cost-sharing amount goes directly toward the rider's fuel reimbursement.",
        },
      ],
    },
    {
      category: "Campuses & Multi-Tenancy",
      items: [
        {
          q: "Why is Daffodil International University (DIU) the first university?",
          a: "DIU was chosen as our launch tenant because of the substantial daily transit flow between central Dhaka (Mirpur, Dhanmondi, Uttara) and the Daffodil Smart City campus in Ashulia, where commute solutions create maximum immediate benefit for students.",
        },
        {
          q: "Can more universities join later?",
          a: "Yes! Varsity Chaka's backend architecture is engineered from the ground up to support multiple universities with isolated student directories and campus-specific corridors. Other universities will be onboarded in subsequent phases.",
        },
      ],
    },
  ];

  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">Got Questions?</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">Frequently Asked Questions</h1>
        <p style="font-size: 1.15rem;">
          Everything you need to know about our student-first mobility model, safety standards, and launch guidelines.
        </p>
      </div>
    </section>

    <!-- ACCORDION CONTENT -->
    <section class="section">
      <div class="container" style="max-width: 860px;">
        ${faqs
          .map(
            (cat, catIdx) => `
          <div style="margin-bottom: 3rem;">
            <h2 style="font-size: 1.4rem; color: var(--secondary); margin-bottom: 1.25rem; border-bottom: 2px solid var(--border-subtle); padding-bottom: 0.5rem;">
              ${cat.category}
            </h2>
            <div class="accordion">
              ${cat.items
                .map(
                  (item, itemIdx) => `
                <div class="accordion-item ${catIdx === 0 && itemIdx === 0 ? "active" : ""}">
                  <button class="accordion-header">
                    <span>${item.q}</span>
                    <span class="accordion-icon">&#9662;</span>
                  </button>
                  <div class="accordion-body">
                    ${item.a}
                  </div>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        `
          )
          .join("")}

        <!-- Still Have Questions Box -->
        <div class="card text-center" style="padding: 2.5rem; background-color: var(--bg-subtle); margin-top: 2rem;">
          <h3 style="margin-bottom: 0.5rem;">Still have questions?</h3>
          <p style="margin-bottom: 1.5rem;">Our campus support desk is ready to answer questions regarding routes, verification, and launch schedules.</p>
          <div>
            <a href="#/contact" class="btn btn-primary">Contact Campus Support</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function initFAQEvents() {
  document.querySelectorAll(".accordion-header").forEach((header) => {
    header.addEventListener("click", () => {
      const item = header.parentElement;
      if (item) {
        item.classList.toggle("active");
      }
    });
  });
}

