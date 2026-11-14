import { t } from "../utils/i18n.js";

/**
 * Frequently Asked Questions (FAQ) Page View (Fully Bilingual)
 */
export function renderFAQPage() {
  const faqs = [
    {
      category: t("faq_cat_basics"),
      items: [
        {
          q: t("faq_q1"),
          a: t("faq_a1"),
        },
        {
          q: t("faq_q2"),
          a: t("faq_a2"),
        },
        {
          q: t("faq_q3"),
          a: t("faq_a3"),
        },
      ],
    },
    {
      category: t("faq_cat_safety"),
      items: [
        {
          q: t("faq_q4"),
          a: t("faq_a4"),
        },
        {
          q: t("faq_q5"),
          a: t("faq_a5"),
        },
        {
          q: t("faq_q6"),
          a: t("faq_a6"),
        },
      ],
    },
    {
      category: t("faq_cat_ethics"),
      items: [
        {
          q: t("faq_q7"),
          a: t("faq_a7"),
        },
        {
          q: t("faq_q8"),
          a: t("faq_a8"),
        },
      ],
    },
    {
      category: t("faq_cat_tenancy"),
      items: [
        {
          q: t("faq_q9"),
          a: t("faq_a9"),
        },
        {
          q: t("faq_q10"),
          a: t("faq_a10"),
        },
      ],
    },
  ];

  return `
    <!-- HEADER -->
    <section class="section section-muted" style="padding-top: 4rem; padding-bottom: 3.5rem;">
      <div class="container text-center" style="max-width: 800px;">
        <span class="badge badge-primary">${t("faq_header_badge")}</span>
        <h1 style="margin: 1rem 0 1.25rem 0;">${t("faq_header_title")}</h1>
        <p style="font-size: 1.15rem;">
          ${t("faq_header_desc")}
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
          <h3 style="margin-bottom: 0.5rem;">${t("faq_still_title")}</h3>
          <p style="margin-bottom: 1.5rem;">${t("faq_still_desc")}</p>
          <div>
            <a href="#/contact" class="btn btn-primary">${t("faq_still_btn")}</a>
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
