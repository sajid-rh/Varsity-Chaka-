import { t } from "../utils/i18n.js";

/**
 * Frequently Asked Questions (FAQ) Page View (Fully Bilingual, Modern & Searchable)
 */
export function renderFAQPage() {
  const categories = [
    {
      id: "basics",
      name: t("faq_cat_basics"),
      sub: t("faq_cat_basics_sub"),
      icon: "💡",
      items: [
        { q: t("faq_q1"), a: t("faq_a1") },
        { q: t("faq_q2"), a: t("faq_a2") },
        { q: t("faq_q3"), a: t("faq_a3") },
      ],
    },
    {
      id: "safety",
      name: t("faq_cat_safety"),
      sub: t("faq_cat_safety_sub"),
      icon: "🛡️",
      items: [
        { q: t("faq_q4"), a: t("faq_a4") },
        { q: t("faq_q5"), a: t("faq_a5") },
        { q: t("faq_q6"), a: t("faq_a6") },
      ],
    },
    {
      id: "ethics",
      name: t("faq_cat_ethics"),
      sub: t("faq_cat_ethics_sub"),
      icon: "⛽",
      items: [
        { q: t("faq_q7"), a: t("faq_a7") },
        { q: t("faq_q8"), a: t("faq_a8") },
      ],
    },
    {
      id: "tenancy",
      name: t("faq_cat_tenancy"),
      sub: t("faq_cat_tenancy_sub"),
      icon: "🏛️",
      items: [
        { q: t("faq_q9"), a: t("faq_a9") },
        { q: t("faq_q10"), a: t("faq_a10") },
      ],
    },
  ];

  return `
    <!-- 1. FAQ HERO SECTION WITH SEARCH BAR -->
    <section class="faq-hero-section">
      <div class="container text-center" style="max-width: 820px;">
        <span class="faq-hero-badge">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          ${t("faq_header_badge")}
        </span>
        <h1 class="faq-hero-title">${t("faq_header_title")}</h1>
        <p class="faq-hero-desc">
          ${t("faq_header_desc")}
        </p>

        <!-- Interactive Search Bar -->
        <div class="faq-search-box">
          <svg class="faq-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input 
            type="text" 
            id="faq-search-input" 
            class="faq-search-input" 
            placeholder="${t("faq_search_placeholder")}" 
            autocomplete="off"
          />
        </div>
      </div>
    </section>

    <!-- 2. FAQ CATEGORY NAVIGATION BUTTONS -->
    <nav class="faq-cat-nav">
      <div class="container">
        <div class="faq-cat-bar">
          <button class="faq-cat-btn active" data-category="all">
            ${t("faq_cat_all")}
          </button>
          <button class="faq-cat-btn" data-category="basics">
            💡 ${t("faq_cat_basics")}
          </button>
          <button class="faq-cat-btn" data-category="safety">
            🛡️ ${t("faq_cat_safety")}
          </button>
          <button class="faq-cat-btn" data-category="ethics">
            ⛽ ${t("faq_cat_ethics")}
          </button>
          <button class="faq-cat-btn" data-category="tenancy">
            🏛️ ${t("faq_cat_tenancy")}
          </button>
        </div>
      </div>
    </nav>

    <!-- 3. QUICK ANSWERS FOR STUDENTS SECTION (repeat(3, 1fr)) -->
    <section class="faq-quick-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="faq-hero-badge">${t("faq_quick_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("faq_quick_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 1.05rem;">
            ${t("faq_quick_desc")}
          </p>
        </div>

        <div class="faq-quick-grid">
          <!-- Card 1: Who Can Join -->
          <div class="faq-quick-card card-accent-teal">
            <div class="faq-quick-iconbox">🎓</div>
            <h3 class="faq-quick-title">${t("faq_quick_c1_title")}</h3>
            <p class="faq-quick-desc">${t("faq_quick_c1_desc")}</p>
          </div>

          <!-- Card 2: How Does a Ride Work -->
          <div class="faq-quick-card card-accent-amber">
            <div class="faq-quick-iconbox">🏍️</div>
            <h3 class="faq-quick-title">${t("faq_quick_c2_title")}</h3>
            <p class="faq-quick-desc">${t("faq_quick_c2_desc")}</p>
          </div>

          <!-- Card 3: How Is Safety Maintained -->
          <div class="faq-quick-card card-accent-emerald">
            <div class="faq-quick-iconbox">🛡️</div>
            <h3 class="faq-quick-title">${t("faq_quick_c3_title")}</h3>
            <p class="faq-quick-desc">${t("faq_quick_c3_desc")}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. MAIN FAQ ACCORDIONS CONTENT -->
    <section class="faq-main-section">
      <div class="container" style="max-width: 860px;">
        
        <div id="faq-categories-container">
          ${categories
            .map(
              (cat) => `
            <div class="faq-category-block" data-cat-id="${cat.id}">
              <div class="faq-cat-header-wrap">
                <div class="faq-cat-icon">${cat.icon}</div>
                <div>
                  <h3 class="faq-cat-heading">${cat.name}</h3>
                  <p class="faq-cat-sub">${cat.sub}</p>
                </div>
              </div>

              <div class="faq-acc-list">
                ${cat.items
                  .map(
                    (item) => `
                  <div class="faq-acc-item" data-question="${item.q.toLowerCase()}" data-answer="${item.a.toLowerCase()}">
                    <button class="faq-acc-header" type="button" aria-expanded="false">
                      <span>${item.q}</span>
                      <span class="faq-acc-icon">+</span>
                    </button>
                    <div class="faq-acc-body">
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
        </div>

        <!-- No Results Fallback State -->
        <div id="faq-no-results" style="display: none; text-align: center; padding: 4rem 1.5rem; background: var(--bg-card); border-radius: var(--radius-xl); border: 1px solid var(--border-subtle); margin-top: 1rem;">
          <div style="font-size: 2.5rem; margin-bottom: 1rem;">🔍</div>
          <h3 style="font-size: 1.35rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--text-main);">${t("faq_no_results")}</h3>
          <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 1.5rem;">Try searching with different terms or explore all categories.</p>
          <button id="faq-reset-btn" class="btn btn-outline btn-sm" style="border-radius: 9999px;">
            Reset Search Filter
          </button>
        </div>

      </div>
    </section>

    <!-- 5. VISUAL HELP SECTION (2-Column 1fr 1fr) -->
    <section class="faq-help-section">
      <div class="container">
        <div class="faq-help-grid">
          
          <!-- Left: High Quality Student Connection Photo -->
          <div class="faq-help-img-wrap">
            <img src="/images/gallery-students-connect.jpg" alt="${t("faq_help_title")}" class="faq-help-img" loading="lazy" />
          </div>

          <!-- Right: Guidance & Support CTAs -->
          <div>
            <span class="faq-hero-badge" style="margin-bottom: 0.75rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
              </svg>
              ${t("faq_help_badge")}
            </span>
            <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); line-height: 1.25; margin-bottom: 0.75rem;">
              ${t("faq_help_title")}
            </h2>
            <p style="color: var(--text-muted); font-size: 1rem; line-height: 1.6; margin-bottom: 1.5rem;">
              ${t("faq_help_desc")}
            </p>

            <div class="faq-help-btns">
              <a href="#/contact" class="btn btn-primary" style="font-weight: 700;">
                ${t("faq_help_btn1")} →
              </a>
              <a href="#/how-it-works" class="btn btn-outline" style="font-weight: 600;">
                ${t("faq_help_btn2")}
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- 6. IMPROVED STILL HAVE QUESTIONS CTA -->
    <section class="faq-still-section">
      <div class="container">
        <div class="faq-still-card">
          <div style="width: 56px; height: 56px; border-radius: 50%; background: rgba(15, 118, 110, 0.1); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 1.6rem; margin: 0 auto 1.25rem;">
            💬
          </div>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.25rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("faq_still_title")}
          </h2>
          <p style="font-size: 1.05rem; color: var(--text-muted); line-height: 1.6; max-width: 580px; margin: 0 auto 2rem;">
            ${t("faq_still_desc")}
          </p>
          <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
            <a href="#/contact" class="btn btn-primary btn-lg" style="font-weight: 700;">
              ${t("faq_still_btn")} →
            </a>
            <a href="#/safety" class="btn btn-outline btn-lg" style="font-weight: 600;">
              ${t("faq_still_btn_safety")}
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. SMALL TRUST SECTION BEFORE FOOTER (repeat(3, 1fr)) -->
    <section class="faq-trust-section">
      <div class="container">
        <div class="text-center" style="max-width: 680px; margin: 0 auto 3rem auto;">
          <span class="faq-hero-badge">${t("faq_trust_badge")}</span>
          <h2 style="font-size: clamp(1.85rem, 3.5vw, 2.35rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.75rem;">
            ${t("faq_trust_title")}
          </h2>
        </div>

        <div class="faq-trust-grid">
          <!-- Trust Indicator 1 -->
          <div class="faq-trust-card">
            <div class="faq-trust-check-icon">✓</div>
            <div>
              <h4 class="faq-trust-card-title">${t("faq_trust_i1")}</h4>
              <p class="faq-trust-card-sub">${t("faq_trust_i1_sub")}</p>
            </div>
          </div>

          <!-- Trust Indicator 2 -->
          <div class="faq-trust-card">
            <div class="faq-trust-check-icon">✓</div>
            <div>
              <h4 class="faq-trust-card-title">${t("faq_trust_i2")}</h4>
              <p class="faq-trust-card-sub">${t("faq_trust_i2_sub")}</p>
            </div>
          </div>

          <!-- Trust Indicator 3 -->
          <div class="faq-trust-card">
            <div class="faq-trust-check-icon">✓</div>
            <div>
              <h4 class="faq-trust-card-title">${t("faq_trust_i3")}</h4>
              <p class="faq-trust-card-sub">${t("faq_trust_i3_sub")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function initFAQEvents() {
  const searchInput = document.getElementById("faq-search-input");
  const catButtons = document.querySelectorAll(".faq-cat-btn");
  const categoryBlocks = document.querySelectorAll(".faq-category-block");
  const noResults = document.getElementById("faq-no-results");
  const resetBtn = document.getElementById("faq-reset-btn");
  let activeCategory = "all";

  // Accordion Toggle Handling
  document.querySelectorAll(".faq-acc-header").forEach((header) => {
    header.addEventListener("click", () => {
      const item = header.closest(".faq-acc-item");
      if (!item) return;
      const isOpen = item.classList.contains("active");

      // Optional: close other accordions in the same list or allow multi-expand
      item.classList.toggle("active");
      header.setAttribute("aria-expanded", !isOpen);
    });
  });

  // Filter Logic based on Active Category and Search Query
  function filterFaqs() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    let visibleItemsCount = 0;

    categoryBlocks.forEach((block) => {
      const blockCatId = block.getAttribute("data-cat-id");
      const isCatMatch = activeCategory === "all" || activeCategory === blockCatId;
      const items = block.querySelectorAll(".faq-acc-item");
      let blockVisibleCount = 0;

      items.forEach((item) => {
        const questionText = item.getAttribute("data-question") || "";
        const answerText = item.getAttribute("data-answer") || "";
        const matchesQuery = query === "" || questionText.includes(query) || answerText.includes(query);

        if (isCatMatch && matchesQuery) {
          item.style.display = "block";
          blockVisibleCount++;
          visibleItemsCount++;
        } else {
          item.style.display = "none";
        }
      });

      // Show/hide entire category block
      block.style.display = blockVisibleCount > 0 ? "block" : "none";
    });

    if (noResults) {
      noResults.style.display = visibleItemsCount === 0 ? "block" : "none";
    }
  }

  // Real-time Search Input Listener
  if (searchInput) {
    searchInput.addEventListener("input", filterFaqs);
  }

  // Category Filter Buttons
  catButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      catButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.getAttribute("data-category") || "all";
      filterFaqs();
    });
  });

  // Reset Filter Button
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      activeCategory = "all";
      catButtons.forEach((b) => {
        if (b.getAttribute("data-category") === "all") b.classList.add("active");
        else b.classList.remove("active");
      });
      filterFaqs();
    });
  }
}
