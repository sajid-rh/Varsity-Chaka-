/**
 * Varsity Chaka Admin UI Kit
 * Reusable enterprise SaaS components for all 22 Admin Management areas.
 */

export function renderPageHeader({ title, subtitle, breadcrumbs = [], actionBtnHtml = "" }) {
  const crumbsHtml =
    breadcrumbs.length > 0
      ? `
      <div class="admin-breadcrumbs" style="margin-bottom: 0.25rem; font-size: 0.74rem;">
        <a href="#/admin/dashboard">Admin</a>
        ${breadcrumbs
          .map(
            (b) => `
          <span class="crumb-sep">/</span>
          ${b.href ? `<a href="${b.href}">${b.label}</a>` : `<span>${b.label}</span>`}
        `
          )
          .join("")}
      </div>
    `
      : "";

  return `
    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.15rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        ${crumbsHtml}
        <h3 style="font-size: 1.18rem; margin: 0; color: var(--text-main); font-weight: 800; letter-spacing: -0.01em;">${title}</h3>
        ${
          subtitle
            ? `<p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0; line-height: 1.35;">${subtitle}</p>`
            : ""
        }
      </div>
      ${actionBtnHtml ? `<div>${actionBtnHtml}</div>` : ""}
    </div>
  `;
}

export function renderSummaryCards(cards = []) {
  if (!cards || cards.length === 0) return "";
  const cols = Math.min(cards.length, 4);

  return `
    <div class="grid grid-${cols}" style="gap: 1.25rem; margin-bottom: 2rem;">
      ${cards
        .map(
          (c) => `
        <div class="admin-stat-card">
          <div>
            <div style="font-size: 0.76rem; font-weight: 700; color: var(--text-muted);">
              ${c.title}
            </div>
            <div style="font-size: 1.85rem; font-weight: 800; color: ${c.color || "var(--text-main)"}; margin-top: 0.25rem;">
              ${c.value}
            </div>
            ${c.subtitle ? `<div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.25rem;">${c.subtitle}</div>` : ""}
          </div>
          ${
            c.icon
              ? `<div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: ${c.bg || "var(--bg-subtle)"}; color: ${c.color || "var(--primary)"}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${c.icon}
                </div>`
              : ""
          }
        </div>
      `
        )
        .join("")}
    </div>
  `;
}

export function renderFilterBar({
  searchPlaceholder = "Search records...",
  searchId = "admin-search-input",
  filterSelects = [],
  tabs = [],
  activeTab = "",
  actionsHtml = "",
}) {
  const tabsHtml =
    tabs.length > 0
      ? `
      <div class="admin-filter-tabs">
        ${tabs
          .map(
            (t) => `
          <a href="${t.href}" class="admin-filter-tab ${activeTab === t.id ? "active" : ""}">
            ${t.label}
          </a>
        `
          )
          .join("")}
      </div>
    `
      : "";

  const selectsHtml = filterSelects
    .map(
      (s) => `
      <select id="${s.id}" class="form-control" style="font-size: 0.85rem; padding: 0.5rem 0.85rem; min-width: 140px;">
        ${s.options.map((o) => `<option value="${o.value}">${o.label}</option>`).join("")}
      </select>
    `
    )
    .join("");

  return `
    <div class="admin-filter-bar">
      ${tabsHtml}
      <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; margin-left: auto;">
        ${
          searchId
            ? `<div style="min-width: 240px;">
                <input 
                  type="text" 
                  id="${searchId}" 
                  class="form-control" 
                  placeholder="${searchPlaceholder}" 
                  style="font-size: 0.85rem; padding: 0.5rem 0.85rem;"
                />
              </div>`
            : ""
        }
        ${selectsHtml}
        ${actionsHtml}
      </div>
    </div>
  `;
}

export function renderStatusBadge(status, customLabel = null) {
  const s = String(status).toLowerCase();
  const label = customLabel || status;

  if (["active", "verified", "completed", "approved", "published", "live"].includes(s)) {
    return `<span class="badge badge-live" style="font-size: 0.72rem;">${label}</span>`;
  }
  if (["pending", "needs review", "scheduled", "in_review"].includes(s)) {
    return `<span class="badge" style="background: rgba(245, 158, 11, 0.15); color: #d97706; font-size: 0.72rem; font-weight: 600;">${label}</span>`;
  }
  if (["suspended", "inactive", "cancelled", "rejected", "blocked", "archived", "disabled"].includes(s)) {
    return `<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; font-size: 0.72rem; font-weight: 600;">${label}</span>`;
  }
  if (["admin", "super_admin"].includes(s)) {
    return `<span class="badge badge-accent" style="font-size: 0.72rem;">${label}</span>`;
  }
  return `<span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); font-size: 0.72rem;">${label}</span>`;
}

export function renderEmptyState({
  icon = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>`,
  title = "No records found",
  message = "No matching items match the criteria or have been created yet.",
  actionText = "",
  actionHref = "",
}) {
  return `
    <div style="text-align: center; padding: 3.5rem 1.5rem; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-subtle); margin: 1rem 0;">
      <div style="width: 54px; height: 54px; border-radius: 50%; background: var(--bg-subtle); color: var(--text-light); display: inline-flex; align-items: center; justify-content: center; margin-bottom: 1rem;">
        ${icon}
      </div>
      <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin: 0 0 0.35rem 0;">${title}</h4>
      <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 480px; margin: 0 auto 1.25rem auto; line-height: 1.5;">${message}</p>
      ${
        actionText && actionHref
          ? `<a href="${actionHref}" class="btn btn-primary btn-sm">${actionText}</a>`
          : ""
      }
    </div>
  `;
}

export function renderFutureNotice(title, phase = "Phase 4", description = "") {
  return `
    <div style="background-color: var(--bg-card); border: 1px solid var(--border-subtle); border-left: 4px solid var(--primary); border-radius: var(--radius-md); padding: 1.25rem 1.5rem; margin-bottom: 1.75rem; display: flex; align-items: flex-start; gap: 1rem;">
      <div style="width: 36px; height: 36px; border-radius: var(--radius-sm); background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
      </div>
      <div>
        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
          <h4 style="font-size: 0.95rem; margin: 0; color: var(--text-main);">${title}</h4>
          <span class="badge" style="background: var(--bg-subtle); color: var(--text-muted); font-size: 0.7rem;">Scheduled for ${phase}</span>
        </div>
        <p style="font-size: 0.84rem; color: var(--text-muted); margin: 0; line-height: 1.5;">
          ${description || "This management interface is prepared with clean UI structures and ready for integration when the corresponding backend engine is activated."}
        </p>
      </div>
    </div>
  `;
}

