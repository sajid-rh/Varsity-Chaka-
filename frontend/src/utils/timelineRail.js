/**
 * Shared Timeline Rail Helper (timelineRail.js)
 * Renders a left-side Date Pill + vertical connector line + status node icon beside any card.
 */

export function ensureTimelineRailStyles() {
  if (document.getElementById("vc-timeline-rail-styles")) return;
  const style = document.createElement("style");
  style.id = "vc-timeline-rail-styles";
  style.textContent = `
    .vc-timeline-list {
      display: flex;
      flex-direction: column;
    }
    .vc-timeline-row {
      display: flex;
      align-items: stretch;
      gap: 14px;
    }
    .vc-timeline-left {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    .vc-timeline-date-pill {
      width: 98px;
      padding: 7px 10px;
      border-radius: 10px;
      background: var(--bg-card, #ffffff);
      border: 1px solid var(--border-subtle, #e2e8f0);
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.04);
      text-align: center;
      flex-shrink: 0;
    }
    .vc-timeline-date-main {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--text-main, #0f172a);
      line-height: 1.25;
      white-space: nowrap;
    }
    .vc-timeline-date-day {
      font-size: 10.5px;
      font-weight: 500;
      color: var(--text-muted, #64748b);
      margin-top: 2px;
      line-height: 1.1;
    }
    .vc-timeline-track {
      position: relative;
      width: 24px;
      align-self: stretch;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .vc-timeline-track::before {
      content: "";
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: 1.5px;
      transform: translateX(-50%);
      background: var(--border-subtle, #e2e8f0);
    }
    .vc-timeline-row:first-child .vc-timeline-track::before {
      top: 50%;
    }
    .vc-timeline-row:last-child .vc-timeline-track::before {
      bottom: 50%;
    }
    .vc-timeline-row:only-child .vc-timeline-track::before {
      display: none;
    }
    .vc-timeline-node {
      position: relative;
      z-index: 1;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      box-shadow: 0 0 0 3px var(--bg-page, #f8fafc);
    }
    .vc-timeline-node--completed { background: #10b981; }
    .vc-timeline-node--active { background: #3b82f6; }
    .vc-timeline-node--pending { background: #f59e0b; }
    .vc-timeline-node--cancelled { background: #ef4444; }
    .vc-timeline-card-col {
      flex: 1;
      min-width: 0;
      padding: 6px 0;
    }
    @media (max-width: 640px) {
      .vc-timeline-left {
        display: none;
      }
    }
  `;
  document.head.appendChild(style);
}

export function renderTimelineRow(dateValue, status, cardHtml) {
  ensureTimelineRailStyles();

  let dateMain = "Scheduled";
  let dateDay = "Ride";
  if (dateValue) {
    const d = new Date(dateValue);
    if (!isNaN(d.getTime())) {
      dateMain = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      dateDay = d.toLocaleDateString("en-US", { weekday: "short" });
    }
  }

  const st = String(status || "").toLowerCase();
  let nodeClass = "vc-timeline-node--active";
  let nodeIcon = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

  if (st === "completed") {
    nodeClass = "vc-timeline-node--completed";
  } else if (st === "pending") {
    nodeClass = "vc-timeline-node--pending";
    nodeIcon = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>`;
  } else if (["cancelled", "declined", "rejected"].includes(st)) {
    nodeClass = "vc-timeline-node--cancelled";
    nodeIcon = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
  }

  return `
    <div class="vc-timeline-row">
      <div class="vc-timeline-left" aria-hidden="true">
        <div class="vc-timeline-date-pill">
          <div class="vc-timeline-date-main">${dateMain}</div>
          <div class="vc-timeline-date-day">${dateDay}</div>
        </div>
        <div class="vc-timeline-track">
          <span class="vc-timeline-node ${nodeClass}">${nodeIcon}</span>
        </div>
      </div>
      <div class="vc-timeline-card-col">
        ${cardHtml}
      </div>
    </div>
  `;
}
