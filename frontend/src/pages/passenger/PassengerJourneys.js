import { getUser, fetchWithAuth, isAuthenticated } from "../../utils/auth.js";
import { t } from "../../utils/i18n.js";
import { modernConfirm, modernPrompt, modernAlert } from "../../utils/modalDialog.js";
import { renderTimelineRow } from "../../utils/timelineRail.js";

function getStatusBadge(status) {
  switch (status) {
    case "pending":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #D97706; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #D97706; display: inline-block;"></span>Pending</span>`;
    case "accepted":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #0284C7; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0284C7; display: inline-block;"></span>Accepted</span>`;
    case "confirmed":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #16A34A; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #55B4F0; display: inline-block;"></span>Confirmed</span>`;
    case "started":
    case "in_progress":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #0284C7; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #0284C7; display: inline-block;"></span>In Progress</span>`;
    case "completed":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #16A34A; font-family: Inter, sans-serif;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>Completed</span>`;
    case "declined":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #DC2626; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #DC2626; display: inline-block;"></span>Declined</span>`;
    case "cancelled":
      return `<span style="display: inline-flex; align-items: center; gap: 5px; font-weight: 600; font-size: 12px; color: #DC2626; font-family: Inter, sans-serif;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #DC2626; display: inline-block;"></span>Cancelled</span>`;
    default:
      return `<span style="font-weight: 600; font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">${status || ""}</span>`;
  }
}

/**
 * Modern SaaS Status Badge for My Bookings Page
 */
function getBookingStatusBadge(status) {
  switch (status) {
    case "completed":
      return `
        <span class="booking-status-badge status-completed">
          <span class="status-dot"></span>
          <span>Completed</span>
        </span>`;
    case "pending":
      return `
        <span class="booking-status-badge status-pending">
          <span class="status-dot"></span>
          <span>Pending</span>
        </span>`;
    case "accepted":
      return `
        <span class="booking-status-badge status-accepted">
          <span class="status-dot"></span>
          <span>Accepted</span>
        </span>`;
    case "confirmed":
      return `
        <span class="booking-status-badge status-confirmed">
          <span class="status-dot"></span>
          <span>Confirmed</span>
        </span>`;
    case "started":
      return `
        <span class="booking-status-badge status-started">
          <span class="status-dot"></span>
          <span>In Progress</span>
        </span>`;
    case "declined":
      return `
        <span class="booking-status-badge status-declined">
          <span class="status-dot"></span>
          <span>Declined</span>
        </span>`;
    case "cancelled":
      return `
        <span class="booking-status-badge status-cancelled">
          <span class="status-dot"></span>
          <span>Cancelled</span>
        </span>`;
    default:
      return `
        <span class="booking-status-badge status-default">
          <span class="status-dot"></span>
          <span>${(status || "Unknown").toUpperCase()}</span>
        </span>`;
  }
}

// ==========================================
// 1. MY BOOKINGS PAGE (Modern SaaS Dashboard)
// ==========================================
export function renderMyBookingsPage() {
  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding: 4rem 1rem;">
        <div class="container" style="max-width: 500px;">
          <h2>${t("auth_required_title") || "Authentication Required"}</h2>
          <p style="margin: 1rem 0 1.5rem;">${t("auth_required_desc") || "Please log in to manage your bookings."}</p>
          <a href="#/login" class="btn btn-primary">${t("nav_login") || "Log In"}</a>
        </div>
      </section>
    `;
  }

  return `
    <div class="passenger-bookings-page">
      <style id="passenger-bookings-styles">
        .passenger-bookings-page {
          background-color: #F4F8FC;
          min-height: calc(100vh - 70px);
          margin: -1.5rem;
          padding: 28px 32px 48px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: var(--text-main);
        }
        [data-theme="dark"] .passenger-bookings-page,
        html.dark .passenger-bookings-page,
        body.dark .passenger-bookings-page {
          background-color: var(--bg-page, #0f1116);
        }
        .bookings-container {
          max-width: 1040px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .bookings-page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }
        .bookings-header-left {
          flex: 1;
          min-width: 260px;
        }
        .bookings-header-title {
          font-family: 'Inter', sans-serif;
          font-size: 26px;
          font-weight: 700;
          color: var(--text-main);
          margin: 0 0 4px 0;
          line-height: 1.25;
          letter-spacing: -0.015em;
        }
        .bookings-header-desc {
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 400;
          color: var(--text-muted);
          margin: 0;
          line-height: 1.45;
        }
        .bookings-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .bookings-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 600;
          border-radius: 9px;
          padding: 8px 16px;
          cursor: pointer;
          text-decoration: none;
          line-height: 1.4;
          white-space: nowrap;
          transition: all 0.18s ease;
          border: 1px solid transparent;
        }
        .bookings-btn-sm {
          padding: 6px 13px;
          font-size: 13px;
          border-radius: 8px;
          gap: 5px;
        }
        .bookings-btn-primary {
          background-color: #55B4F0;
          color: #FFFFFF !important;
          border-color: #55B4F0;
          box-shadow: 0 1px 3px rgba(85, 180, 240, 0.25);
        }
        .bookings-btn-primary:hover {
          background-color: #339FE5;
          border-color: #339FE5;
          box-shadow: 0 3px 8px rgba(85, 180, 240, 0.35);
        }
        .bookings-btn-secondary {
          background-color: var(--bg-card);
          color: var(--text-main) !important;
          border-color: var(--border-subtle, #E2EAF2);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
        }
        .bookings-btn-secondary:hover {
          background-color: var(--bg-subtle, #F8FAFC);
          border-color: var(--border-hover, #CBD5E1);
          color: var(--text-main) !important;
        }
        .bookings-btn-danger-outline {
          background-color: var(--bg-card);
          color: #EF4444 !important;
          border-color: rgba(239, 68, 68, 0.25);
        }
        .bookings-btn-danger-outline:hover {
          background-color: rgba(239, 68, 68, 0.1);
          border-color: #EF4444;
          color: #EF4444 !important;
        }
        .bookings-btn-bkash {
          background-color: rgba(226, 19, 110, 0.1);
          color: #E2136E !important;
          border-color: rgba(226, 19, 110, 0.28);
        }
        .bookings-btn-bkash:hover {
          background-color: rgba(226, 19, 110, 0.18);
          border-color: #E2136E;
        }
        .bookings-alert {
          padding: 12px 16px;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .bookings-alert.success {
          background-color: rgba(22, 163, 106, 0.12);
          border: 1px solid rgba(22, 163, 106, 0.28);
          color: #16A36A;
        }
        .bookings-alert.error {
          background-color: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.28);
          color: #EF4444;
        }
        .bookings-tabs-wrapper {
          overflow-x: auto;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
          padding: 2px 1px;
        }
        .bookings-tabs-wrapper::-webkit-scrollbar {
          display: none;
        }
        .bookings-tabs-nav {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-width: max-content;
        }
        .booking-filter-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 15px;
          font-family: 'Inter', sans-serif;
          font-size: 13.5px;
          font-weight: 600;
          color: var(--text-muted);
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          cursor: pointer;
          white-space: nowrap;
          flex: none;
          outline: none;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
          transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease, transform 0.12s ease;
        }
        .booking-filter-btn:hover {
          color: var(--text-main);
          border-color: rgba(85, 180, 240, 0.55);
          background: rgba(85, 180, 240, 0.04);
          transform: translateY(-1px);
        }
        .booking-filter-btn:focus-visible {
          outline: 2px solid #0284c7;
          outline-offset: 2px;
        }
        .booking-filter-btn.active {
          color: #0284c7;
          background: rgba(85, 180, 240, 0.12);
          border-color: #55B4F0;
          box-shadow: 0 2px 8px rgba(85, 180, 240, 0.16);
        }
        .booking-filter-btn.active::after {
          content: "";
          position: absolute;
          left: 12px;
          right: 12px;
          bottom: 0;
          border-bottom: 2px solid #55B4F0;
          border-radius: 2px;
        }
        .bookings-tab-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 22px;
          height: 20px;
          padding: 0 7px;
          font-size: 11.5px;
          font-weight: 700;
          border-radius: 7px;
          background-color: rgba(100, 116, 139, 0.12);
          color: var(--text-muted);
          transition: all 0.16s ease;
        }
        .booking-filter-btn.active .bookings-tab-badge {
          background-color: #55B4F0;
          color: #ffffff;
        }
        [data-theme="dark"] .booking-filter-btn.active,
        html.dark .booking-filter-btn.active,
        body.dark .booking-filter-btn.active {
          color: #7dd3fc;
          background: rgba(85, 180, 240, 0.18);
        }
        .booking-item-card {
          background-color: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: 12px;
          padding: 18px 22px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02);
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .booking-item-card:hover {
          border-color: var(--border-hover, #CBD5E1);
          box-shadow: 0 4px 14px -2px rgba(23, 43, 77, 0.06);
        }
        .booking-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }
        .booking-corridor-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 2px 8px;
          border-radius: 6px;
          background-color: var(--bg-subtle, #F1F5F9);
          border: 1px solid var(--border-subtle);
          color: var(--text-muted);
          font-size: 12px;
          font-weight: 500;
        }
        .booking-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 0;
          background: transparent;
          border: none;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.3;
        }
        .booking-status-badge .status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .booking-status-badge.status-completed {
          background-color: transparent;
          color: var(--text-main, #0f172a);
          font-weight: 700;
          border: none;
        }
        .booking-status-badge.status-completed .status-dot {
          background-color: var(--text-main, #0f172a);
        }
        .booking-status-badge.status-pending {
          background-color: transparent;
          color: #D97706;
          border: none;
        }
        .booking-status-badge.status-pending .status-dot {
          background-color: #D97706;
        }
        .booking-status-badge.status-confirmed {
          background-color: transparent;
          color: #16A34A;
          border: none;
        }
        .booking-status-badge.status-confirmed .status-dot {
          background-color: #16A34A;
        }
        .booking-status-badge.status-accepted {
          background-color: transparent;
          color: #0284C7;
          border: none;
        }
        .booking-status-badge.status-accepted .status-dot {
          background-color: #0284C7;
        }
        .booking-status-badge.status-started {
          background-color: transparent;
          color: #0284C7;
          border: none;
        }
        .booking-status-badge.status-started .status-dot {
          background-color: #0284C7;
        }
        .booking-status-badge.status-cancelled,
        .booking-status-badge.status-declined {
          background-color: transparent;
          color: #DC2626;
          border: none;
        }
        .booking-status-badge.status-cancelled .status-dot,
        .booking-status-badge.status-declined .status-dot {
          background-color: #DC2626;
        }
        .booking-status-badge.status-default {
          background-color: transparent;
          color: var(--text-muted);
          border: none;
        }
        .booking-status-badge.status-default .status-dot {
          background-color: #94A3B8;
        }
        .booking-card-main {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .booking-info-block {
          flex: 1;
          min-width: 280px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .booking-route-heading {
          font-family: 'Inter', sans-serif;
          font-size: 17px;
          font-weight: 700;
          color: var(--text-main);
          margin: 0;
          line-height: 1.35;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .booking-route-arrow {
          color: #94A3B8;
          font-weight: 500;
        }
        .booking-meta-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          font-size: 13px;
          color: var(--text-muted);
        }
        .booking-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .booking-meta-divider {
          color: #CBD5E1;
          font-size: 11px;
        }
        .booking-fuel-amount {
          color: var(--text-main, #0f172a);
          font-weight: 700;
        }
        .booking-rider-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: var(--text-muted);
          background-color: transparent;
          border: none;
          padding: 0;
          width: fit-content;
        }
        .booking-rider-phone-link {
          color: #0284c7;
          text-decoration: none;
          font-weight: 600;
        }
        .booking-rider-phone-link:hover {
          text-decoration: underline;
        }
        .booking-actions-block {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }
        .bookings-empty-card {
          background-color: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: 12px;
          padding: 44px 24px;
          text-align: center;
          max-width: 440px;
          margin: 20px auto;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .bookings-empty-icon-wrap {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background-color: var(--bg-subtle, #F4F8FC);
          border: 1px solid var(--border-subtle);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }
        .bookings-empty-heading {
          font-family: 'Inter', sans-serif;
          font-size: 18px;
          font-weight: 600;
          color: var(--text-main);
          margin: 0 0 6px 0;
        }
        .bookings-empty-desc {
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          color: var(--text-muted);
          margin: 0 0 18px 0;
          line-height: 1.45;
        }
        .bookings-loading-card {
          background-color: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: 12px;
          padding: 48px 24px;
          text-align: center;
          color: var(--text-muted);
          font-size: 14px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.03);
        }
        .bookings-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid var(--border-subtle, #E2EAF2);
          border-top-color: #55B4F0;
          border-radius: 50%;
          animation: bookingsSpin 0.75s linear infinite;
        }
        @keyframes bookingsSpin {
          to { transform: rotate(360deg); }
        }
        @media (max-width: 768px) {
          .passenger-bookings-page {
            padding: 20px 16px 40px !important;
          }
          .bookings-page-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }
          .bookings-header-actions {
            width: 100%;
          }
          .bookings-header-actions .bookings-btn {
            flex: 1;
          }
          .booking-card-main {
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
          }
          .booking-actions-block {
            width: 100%;
            justify-content: flex-start;
            padding-top: 10px;
            border-top: 1px solid var(--border-subtle);
          }
          .booking-actions-block .bookings-btn {
            flex: 1;
            min-width: 110px;
          }
          .booking-meta-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 5px;
          }
          .booking-meta-divider {
            display: none;
          }
        }
      </style>

      <div class="bookings-container">
        <!-- Compact, Left-Aligned Page Header -->
        <div class="bookings-page-header">
          <div class="bookings-header-left">
            <h1 class="bookings-header-title" style="margin: 0;">My Bookings</h1>
          </div>

          <div class="bookings-header-actions">
            <a href="#/find-ride" class="bookings-btn bookings-btn-primary">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <span>Find a Ride</span>
            </a>
          </div>
        </div>

        <!-- Alert Notification -->
        <div id="booking-alert" class="bookings-alert" style="display: none;"></div>

        <!-- Horizontal Tab Navigation with Counts -->
        <div class="bookings-tabs-wrapper">
          <div class="bookings-tabs-nav" role="tablist" aria-label="Booking status filters">
            <button type="button" role="tab" aria-selected="true" class="booking-filter-btn active" data-filter="all">
              <span>All Requests</span>
              <span class="bookings-tab-badge" id="all-count">0</span>
            </button>
            <button type="button" role="tab" aria-selected="false" class="booking-filter-btn" data-filter="active">
              <span>Pending &amp; Confirmed</span>
              <span class="bookings-tab-badge" id="active-count">0</span>
            </button>
            <button type="button" role="tab" aria-selected="false" class="booking-filter-btn" data-filter="completed">
              <span>Completed</span>
              <span class="bookings-tab-badge" id="completed-count">0</span>
            </button>
            <button type="button" role="tab" aria-selected="false" class="booking-filter-btn" data-filter="cancelled">
              <span>Cancelled / Declined</span>
              <span class="bookings-tab-badge" id="cancelled-count">0</span>
            </button>
          </div>
        </div>

        <!-- Bookings List Container -->
        <div id="bookings-list-container">
          <div class="bookings-loading-card">
            <div class="bookings-spinner"></div>
            <span>Loading your bookings...</span>
          </div>
        </div>

        <!-- In-Place Review Modal for Completed Trips -->
        <div id="passenger-review-modal" style="display: none; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px); z-index: 1050; align-items: center; justify-content: center; padding: 1rem;">
          <div style="background: var(--bg-card); width: 100%; max-width: 480px; border-radius: 14px; border: 1px solid var(--border-subtle); box-shadow: 0 20px 40px rgba(0,0,0,0.15); overflow: hidden; animation: bookingModalIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);">
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--border-subtle); background: var(--bg-subtle);">
              <div>
                <h3 style="font-size: 16px; font-weight: 700; color: var(--text-main); margin: 0; font-family: Inter, sans-serif;">Rate Your Rider Captain</h3>
                <span id="review-modal-corridor" style="font-size: 12px; color: var(--text-muted); font-family: Inter, sans-serif;">Campus Corridor Commute</span>
              </div>
              <button id="close-review-modal-btn" type="button" style="background: none; border: none; font-size: 22px; cursor: pointer; color: var(--text-muted); line-height: 1; padding: 2px 6px;">&times;</button>
            </div>
            <div style="padding: 20px;">
              <input type="hidden" id="review-modal-ride-id" value="" />
              <input type="hidden" id="review-modal-rider-id" value="" />
              
              <div style="margin-bottom: 16px;">
                <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">
                  Rider Rating
                </label>
                <div id="review-star-container" style="display: flex; gap: 8px; align-items: center;">
                  <button type="button" class="review-star-btn" data-val="1" style="background: none; border: none; cursor: pointer; padding: 4px; color: #F59E0B;">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                  </button>
                  <button type="button" class="review-star-btn" data-val="2" style="background: none; border: none; cursor: pointer; padding: 4px; color: #F59E0B;">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                  </button>
                  <button type="button" class="review-star-btn" data-val="3" style="background: none; border: none; cursor: pointer; padding: 4px; color: #F59E0B;">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                  </button>
                  <button type="button" class="review-star-btn" data-val="4" style="background: none; border: none; cursor: pointer; padding: 4px; color: #F59E0B;">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                  </button>
                  <button type="button" class="review-star-btn" data-val="5" style="background: none; border: none; cursor: pointer; padding: 4px; color: #F59E0B;">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                  </button>
                  <span id="review-star-label" style="font-size: 13px; font-weight: 600; color: var(--text-main); margin-left: 8px;">5 / 5 - Excellent</span>
                </div>
              </div>

              <div style="margin-bottom: 20px;">
                <label style="display: block; font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px;">
                  Written Feedback (Optional)
                </label>
                <textarea id="review-modal-comment" rows="3" placeholder="How was helmet compliance, riding speed, and punctuality?" style="width: 100%; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; font-family: Inter, sans-serif; resize: vertical; box-sizing: border-box;"></textarea>
              </div>

              <div style="display: flex; justify-content: flex-end; gap: 8px;">
                <button id="cancel-review-modal-btn" type="button" class="bookings-btn bookings-btn-secondary" style="font-size: 13px; padding: 7px 16px;">
                  Cancel
                </button>
                <button id="submit-review-modal-btn" type="button" class="bookings-btn bookings-btn-primary" style="font-size: 13px; padding: 7px 18px;">
                  Submit Review
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initMyBookingsEvents() {
  const container = document.getElementById("bookings-list-container");
  const alertEl = document.getElementById("booking-alert");
  if (!container) return;

  let allRequests = [];
  let currentFilter = "all";

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.className = isErr ? "bookings-alert error" : "bookings-alert success";
    alertEl.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        ${isErr 
          ? '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>' 
          : '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>'}
      </svg>
      <span>${msg}</span>
    `;
    alertEl.style.display = "flex";
    setTimeout(() => { alertEl.style.display = "none"; }, 5000);
  };

  const renderList = () => {
    let filtered = allRequests;
    if (currentFilter === "active") {
      filtered = allRequests.filter(r => ["pending", "accepted", "confirmed", "started"].includes(r.status));
    } else if (currentFilter === "completed") {
      filtered = allRequests.filter(r => r.status === "completed");
    } else if (currentFilter === "cancelled") {
      filtered = allRequests.filter(r => ["cancelled", "declined"].includes(r.status));
    }

    if (filtered.length === 0) {
      let emptyHeading = "No Bookings Found";
      let emptyDesc = "You don't have any ride requests or confirmed bookings yet.";
      if (currentFilter === "active") {
        emptyHeading = "No Active Requests";
        emptyDesc = "You don't have any pending or confirmed bookings at the moment.";
      } else if (currentFilter === "completed") {
        emptyHeading = "No Completed Trips";
        emptyDesc = "You haven't completed any rides yet. Book a ride to start commuting!";
      } else if (currentFilter === "cancelled") {
        emptyHeading = "No Cancelled Requests";
        emptyDesc = "No cancelled or declined ride requests in your record.";
      }

      container.innerHTML = `
        <div class="bookings-empty-card">
          <div class="bookings-empty-icon-wrap">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#55B4F0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>
          <h3 class="bookings-empty-heading">${emptyHeading}</h3>
          <p class="bookings-empty-desc">${emptyDesc}</p>
          <a href="#/find-ride" class="bookings-btn bookings-btn-primary">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <span>Find a Ride Now</span>
          </a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="vc-timeline-list">
        ${filtered.map(req => {
          const ride = req.ride || {};
          let formattedDateStr = "Flexible Schedule";
          if (ride.departure_time) {
            try {
              const depDate = new Date(ride.departure_time);
              if (!isNaN(depDate.getTime())) {
                const datePart = depDate.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
                const timePart = depDate.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                  hour12: true,
                });
                formattedDateStr = `${datePart} at ${timePart}`;
              }
            } catch (e) {
              formattedDateStr = ride.departure_time;
            }
          }

          const fuelAmount = req.payment_amount != null ? req.payment_amount : (ride.contribution_bdt != null ? ride.contribution_bdt : 60);
          const rider = ride.rider || req.rider || {};
          const riderName = rider.full_name || "Varsity Captain";
          const riderPhone = rider.phone || "";
          const payStatus = req.payment_status || "unpaid";
          const payMethod = req.payment_method || "";

          // Build complete, non-hardcoded payment section URL with all booking dossier params
          const payParams = new URLSearchParams({
            booking_id: req.id,
            ride_id: ride.id || req.ride_id || "",
            amount: fuelAmount,
            rider_id: ride.rider_id || rider.id || "",
            rider_name: riderName,
            rider_phone: riderPhone,
            passenger_id: req.passenger_id || "",
            origin: ride.origin || "",
            destination: ride.destination || "",
            corridor: ride.corridor || "",
            booking_status: req.status || "confirmed",
            payment_status: payStatus,
          });
          const checkoutUrl = `#/checkout?${payParams.toString()}`;

          const cardHtml = `
            <div class="booking-item-card">
              <!-- Top Section: Corridor and Status Badge -->
              <div class="booking-card-top">
                <div class="booking-corridor-badge">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
                  <span>${ride.corridor || "Campus Corridor"}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  ${getBookingStatusBadge(req.status)}
                </div>
              </div>

              <!-- Main Section: Route Heading, Info, Actions -->
              <div class="booking-card-main">
                <div class="booking-info-block">
                  <h3 class="booking-route-heading">
                    <span>${ride.origin || "Pickup"}</span>
                    <span class="booking-route-arrow">→</span>
                    <span>${ride.destination || "Destination"}</span>
                  </h3>

                  <div class="booking-meta-row">
                    <!-- Departure Date & Time -->
                    <div class="booking-meta-item">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                      <span>${formattedDateStr}</span>
                    </div>

                    <span class="booking-meta-divider">•</span>

                    <!-- Pickup Point -->
                    <div class="booking-meta-item">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                      <span>Pickup: <strong style="color: var(--text-main);">${req.pickup_point || "Campus Gate"}</strong>${req.note ? ` <em style="color: #94A3B8;">(${req.note})</em>` : ''}</span>
                    </div>

                    <span class="booking-meta-divider">•</span>

                    <!-- Fuel Contribution -->
                    <div class="booking-meta-item">
                      <span>Fuel Share: <strong class="booking-fuel-amount">৳${fuelAmount}</strong></span>
                      ${ride.contribution_bdt != null && Number(fuelAmount) !== Number(ride.contribution_bdt) ? `
                        <span style="font-size: 11px; color: var(--text-muted); margin-left: 4px;">(Proposed: ৳${ride.contribution_bdt})</span>
                      ` : ""}
                    </div>

                    <span class="booking-meta-divider">•</span>

                    <!-- Payment Status Indicator -->
                    <div class="booking-meta-item">
                      ${payStatus === "paid" ? `
                        <span style="color: #15803d; font-weight: 700; font-size: 12px; display: inline-flex; align-items: center; gap: 4px;">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                          ${payMethod === "cash" ? "Cash Paid (Confirmed by Rider)" : "Paid Online"}
                        </span>
                      ` : payStatus === "awaiting_cash_confirmation" ? `
                        <span style="color: #D97706; font-weight: 600; font-size: 12px; display: inline-flex; align-items: center; gap: 4px;">
                          <span style="width: 6px; height: 6px; border-radius: 50%; background: #D97706; display: inline-block;"></span>
                          Awaiting Cash Confirmation
                        </span>
                      ` : `
                        <span style="color: var(--text-muted); font-size: 12px;">Payment: <strong style="color: #EF4444;">Unpaid</strong></span>
                      `}
                    </div>
                  </div>

                  <!-- Optional Rider details -->
                  ${riderPhone ? `
                    <div class="booking-rider-chip">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                      <span>Rider: <strong>${riderName}</strong></span>
                      <span style="color: #CBD5E1;">•</span>
                      <a href="tel:${riderPhone}" class="booking-rider-phone-link">${riderPhone}</a>
                    </div>
                  ` : ''}

                  ${payStatus === "paid" && req.cash_confirmed_at ? `
                    <div style="font-size: 11px; color: #16A36A; margin-top: 6px; display: flex; align-items: center; gap: 4px;">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 14 14"></polyline></svg>
                      Cash received by rider on ${new Date(req.cash_confirmed_at).toLocaleDateString([], {month:'short', day:'numeric'})} at ${new Date(req.cash_confirmed_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                    </div>
                  ` : ''}

                  ${req.status === "pending" && req.rider_counter_fare_bdt != null ? `
                    <div style="margin-top: 8px; padding: 8px 12px; border-radius: 8px; background: rgba(217, 119, 6, 0.08); border: 1px solid rgba(217, 119, 6, 0.25); font-size: 12px; color: var(--text-main);">
                      <strong style="color: #D97706;">Rider Counter-Offer: ৳${req.rider_counter_fare_bdt}</strong>
                      <span style="color: var(--text-muted);"> (Proposed rate: ৳${req.proposed_fare_bdt ?? ride.contribution_bdt ?? fuelAmount})</span>
                      ${req.fare_negotiation_note ? `<div style="font-style: italic; color: var(--text-muted); margin-top: 2px;">"${req.fare_negotiation_note}"</div>` : ""}
                    </div>
                  ` : ""}
                </div>

                <!-- Action Section (Aligned Right on Desktop) -->
                <div class="booking-actions-block">
                  ${req.status === "accepted" ? `
                    <button type="button" class="bookings-btn bookings-btn-sm bookings-btn-primary confirm-booking-btn" data-id="${req.id}">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      <span>Confirm Seat</span>
                    </button>
                    <button type="button" class="bookings-btn bookings-btn-sm bookings-btn-danger-outline cancel-booking-btn" data-id="${req.id}">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      <span>Cancel</span>
                    </button>
                  ` : req.status === "confirmed" ? `
                    ${payStatus === "paid" ? `
                      <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 700; color: var(--text-main, #0f172a); padding: 5px 12px; border-radius: 6px; background: var(--bg-subtle, #f1f5f9); border: 1px solid var(--border-subtle, #e2e8f0);">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        <span>${payMethod === "cash" ? "Cash Paid ✓" : "Paid ✓"}</span>
                      </span>
                    ` : payStatus === "awaiting_cash_confirmation" ? `
                      <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: #D97706; padding: 5px 12px; border-radius: 6px; background: rgba(217, 119, 6, 0.08); border: 1px solid rgba(217, 119, 6, 0.2);">
                        <span style="width: 6px; height: 6px; border-radius: 50%; background: #D97706; display: inline-block;"></span>
                        <span>Awaiting Cash Receipt</span>
                      </span>
                      <a href="${checkoutUrl}" class="bookings-btn bookings-btn-sm bookings-btn-secondary">
                        <span>Payment Details</span>
                      </a>
                    ` : ""}
                    <a href="#/live-map" class="bookings-btn bookings-btn-sm bookings-btn-secondary">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>
                      <span>Live Map</span>
                    </a>
                  ` : req.status === "pending" ? `
                    ${req.rider_counter_fare_bdt != null ? `
                      <button type="button" class="bookings-btn bookings-btn-sm bookings-btn-primary accept-counter-btn" data-id="${req.id}" data-fare="${req.rider_counter_fare_bdt}">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        <span>Accept ৳${req.rider_counter_fare_bdt} &amp; Confirm</span>
                      </button>
                      <button type="button" class="bookings-btn bookings-btn-sm bookings-btn-danger-outline decline-counter-btn" data-id="${req.id}">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        <span>Decline Offer</span>
                      </button>
                    ` : `
                      <button type="button" class="bookings-btn bookings-btn-sm bookings-btn-danger-outline cancel-booking-btn" data-id="${req.id}">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        <span>Cancel Request</span>
                      </button>
                    `}
                  ` : req.status === "started" ? `
                    ${payStatus === "paid" ? `
                      <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 700; color: var(--text-main, #0f172a); padding: 5px 12px; border-radius: 6px; background: var(--bg-subtle, #f1f5f9); border: 1px solid var(--border-subtle, #e2e8f0);">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        <span>${payMethod === "cash" ? "Cash Paid ✓" : "Paid ✓"}</span>
                      </span>
                    ` : payStatus === "awaiting_cash_confirmation" ? `
                      <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: #D97706; padding: 5px 12px; border-radius: 6px; background: rgba(217, 119, 6, 0.08); border: 1px solid rgba(217, 119, 6, 0.2);">
                        <span style="width: 6px; height: 6px; border-radius: 50%; background: #D97706; display: inline-block;"></span>
                        <span>Awaiting Cash Receipt</span>
                      </span>
                    ` : req.destination_arrived ? `
                      <a href="${checkoutUrl}" class="bookings-btn bookings-btn-sm bookings-btn-primary">
                        <span>Pay Fuel Share (৳${fuelAmount})</span>
                      </a>
                    ` : ""}
                    <a href="#/live-map" class="bookings-btn bookings-btn-sm bookings-btn-primary">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>
                      <span>View Live Map</span>
                    </a>
                  ` : req.status === "completed" ? `
                    ${payStatus === "paid" ? `
                      <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 700; color: var(--text-main, #0f172a); padding: 5px 12px; border-radius: 6px; background: var(--bg-subtle, #f1f5f9); border: 1px solid var(--border-subtle, #e2e8f0);">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        <span>${payMethod === "cash" ? "Cash Paid ✓" : "Paid ✓"}</span>
                      </span>
                    ` : payStatus === "awaiting_cash_confirmation" ? `
                      <span style="display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: #D97706; padding: 5px 12px; border-radius: 6px; background: rgba(217, 119, 6, 0.08); border: 1px solid rgba(217, 119, 6, 0.2);">
                        <span style="width: 6px; height: 6px; border-radius: 50%; background: #D97706; display: inline-block;"></span>
                        <span>Awaiting Cash Receipt</span>
                      </span>
                      <a href="${checkoutUrl}" class="bookings-btn bookings-btn-sm bookings-btn-secondary">
                        <span>Payment Details</span>
                      </a>
                    ` : `
                      <a href="${checkoutUrl}" class="bookings-btn bookings-btn-sm bookings-btn-primary">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
                        <span>Pay / Tip Fuel (৳${fuelAmount})</span>
                      </a>
                    `}
                    ${req.has_reviewed ? `
                      <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; color: #F59E0B; padding: 5px 10px; border-radius: 6px; background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.2);">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" stroke-width="1"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        Reviewed ★
                      </span>
                    ` : (payStatus === "paid" || payMethod === "cash" || payMethod === "bank") ? `
                      <button type="button" class="bookings-btn bookings-btn-sm bookings-btn-secondary open-review-modal-btn" data-ride-id="${ride.id}" data-rider-id="${ride.rider_id || rider.id}" data-rider-name="${riderName}" data-corridor="${ride.corridor || 'Campus Commute'}">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        <span>Rate Rider</span>
                      </button>
                    ` : `
                      <span style="font-size: 11px; color: var(--text-muted); padding: 4px 8px; background: var(--bg-surface); border-radius: 6px; border: 1px solid var(--border-subtle);">Review unlocks after payment confirmation</span>
                    `}
                  ` : `
                    <a href="#/find-ride" class="bookings-btn bookings-btn-sm bookings-btn-secondary">
                      <span>Book Again</span>
                    </a>
                  `}
                </div>
              </div>
            </div>
          `;
          return renderTimelineRow(ride.departure_time || req.created_at, req.status, cardHtml);
        }).join("")}
      </div>
    `;

    // Attach actions
    container.querySelectorAll(".confirm-booking-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        try {
          const res = await fetchWithAuth(`/api/v1/ride-requests/${id}/confirm`, { method: "POST" });
          if (res.ok) {
            showAlert("Seat confirmed successfully!");
            loadData();
          } else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.detail || "Error confirming seat", true);
          }
        } catch (e) {
          showAlert("Network error", true);
        }
      });
    });

    container.querySelectorAll(".accept-counter-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const fare = btn.getAttribute("data-fare");
        try {
          const res = await fetchWithAuth(`/api/v1/ride-requests/${id}/respond-counter-offer`, {
            method: "POST",
            body: JSON.stringify({ accept: true }),
          });
          if (res.ok) {
            showAlert(`Counter-offer of ৳${fare} accepted and seat confirmed!`);
            loadData();
          } else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.detail || "Unable to accept counter-offer", true);
          }
        } catch (e) {
          showAlert("Network error", true);
        }
      });
    });

    container.querySelectorAll(".decline-counter-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        try {
          const res = await fetchWithAuth(`/api/v1/ride-requests/${id}/respond-counter-offer`, {
            method: "POST",
            body: JSON.stringify({ accept: false }),
          });
          if (res.ok) {
            showAlert("Counter-offer declined.");
            loadData();
          } else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.detail || "Unable to decline counter-offer", true);
          }
        } catch (e) {
          showAlert("Network error", true);
        }
      });
    });

    container.querySelectorAll(".cancel-booking-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const reason = (await modernPrompt("Optional reason for cancellation:", "", "Cancel Booking")) || "";
        try {
          const res = await fetchWithAuth(`/api/v1/ride-requests/${id}/cancel`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reason })
          });
          if (res.ok) {
            showAlert("Booking request cancelled.");
            loadData();
          } else {
            const err = await res.json().catch(() => ({}));
            showAlert(err.detail || "Error cancelling request", true);
          }
        } catch (e) {
          showAlert("Network error", true);
        }
      });
    });

    container.querySelectorAll(".open-review-modal-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const rideId = btn.getAttribute("data-ride-id");
        const riderId = btn.getAttribute("data-rider-id");
        const riderName = btn.getAttribute("data-rider-name");
        const corridor = btn.getAttribute("data-corridor");

        if (reviewRideIdInput) reviewRideIdInput.value = rideId || "";
        if (reviewRiderIdInput) reviewRiderIdInput.value = riderId || "";
        if (reviewModalCorridor) reviewModalCorridor.textContent = `Commute with ${riderName} • ${corridor}`;
        updateStars(5);
        if (reviewModal) reviewModal.style.display = "flex";
      });
    });
  };

  // Review Modal Wiring
  const reviewModal = document.getElementById("passenger-review-modal");
  const reviewModalCorridor = document.getElementById("review-modal-corridor");
  const reviewRideIdInput = document.getElementById("review-modal-ride-id");
  const reviewRiderIdInput = document.getElementById("review-modal-rider-id");
  const reviewCommentInput = document.getElementById("review-modal-comment");
  const reviewStarLabel = document.getElementById("review-star-label");
  let selectedRating = 5;

  const starLabels = {
    1: "1 / 5 - Unsatisfactory",
    2: "2 / 5 - Subpar Safety",
    3: "3 / 5 - Average Commute",
    4: "4 / 5 - Good Commute",
    5: "5 / 5 - Excellent (Safe & Punctual)"
  };

  const updateStars = (val) => {
    selectedRating = val;
    if (reviewStarLabel) reviewStarLabel.textContent = starLabels[val] || `${val} / 5`;
    document.querySelectorAll(".review-star-btn").forEach(btn => {
      const starVal = parseInt(btn.getAttribute("data-val"), 10);
      const svg = btn.querySelector("svg");
      if (svg) {
        if (starVal <= val) {
          svg.setAttribute("fill", "#F59E0B");
          svg.setAttribute("stroke", "#F59E0B");
        } else {
          svg.setAttribute("fill", "none");
          svg.setAttribute("stroke", "#CBD5E1");
        }
      }
    });
  };

  document.querySelectorAll(".review-star-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = parseInt(btn.getAttribute("data-val"), 10);
      updateStars(val);
    });
  });

  const closeReviewModal = () => {
    if (reviewModal) reviewModal.style.display = "none";
    if (reviewCommentInput) reviewCommentInput.value = "";
    updateStars(5);
  };

  document.getElementById("close-review-modal-btn")?.addEventListener("click", closeReviewModal);
  document.getElementById("cancel-review-modal-btn")?.addEventListener("click", closeReviewModal);

  document.getElementById("submit-review-modal-btn")?.addEventListener("click", async () => {
    const rideId = reviewRideIdInput?.value;
    const riderId = reviewRiderIdInput?.value;
    const comment = reviewCommentInput?.value?.trim() || "";

    if (!rideId || !riderId) {
      await modernAlert("Missing trip details for review.");
      return;
    }

    try {
      const res = await fetchWithAuth("/api/v1/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ride_id: parseInt(rideId, 10),
          reviewee_id: parseInt(riderId, 10),
          rating: selectedRating,
          comment: comment || null
        })
      });

      if (res.ok) {
        showAlert("Thank you! Rider rating & feedback submitted successfully.");
        closeReviewModal();
        loadData();
      } else {
        const err = await res.json().catch(() => ({}));
        showAlert(err.detail || "Error submitting review", true);
      }
    } catch (e) {
      showAlert("Network error submitting review", true);
    }
  });

  const loadData = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/my-rides");
      if (res.ok) {
        const data = await res.json();
        allRequests = data.passenger_requests || [];
        
        const allCountEl = document.getElementById("all-count");
        const activeCountEl = document.getElementById("active-count");
        const completedCountEl = document.getElementById("completed-count");
        const cancelledCountEl = document.getElementById("cancelled-count");

        if (allCountEl) allCountEl.textContent = allRequests.length;
        if (activeCountEl) activeCountEl.textContent = allRequests.filter(r => ["pending", "accepted", "confirmed", "started"].includes(r.status)).length;
        if (completedCountEl) completedCountEl.textContent = allRequests.filter(r => r.status === "completed").length;
        if (cancelledCountEl) cancelledCountEl.textContent = allRequests.filter(r => ["cancelled", "declined"].includes(r.status)).length;

        renderList();
      } else {
        container.innerHTML = `
          <div class="bookings-empty-card" style="border-color: rgba(239, 68, 68, 0.25);">
            <div class="bookings-empty-icon-wrap" style="color: #EF4444; background: rgba(239, 68, 68, 0.12);">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            </div>
            <h3 class="bookings-empty-heading" style="color: #EF4444;">Failed to Load Bookings</h3>
            <p class="bookings-empty-desc">We couldn't retrieve your bookings from the server. Please check your connection and try again.</p>
            <button type="button" class="bookings-btn bookings-btn-primary" onclick="window.location.reload()">
              <span>Retry</span>
            </button>
          </div>
        `;
      }
    } catch (e) {
      container.innerHTML = `
        <div class="bookings-empty-card" style="border-color: rgba(239, 68, 68, 0.25);">
          <div class="bookings-empty-icon-wrap" style="color: #EF4444; background: rgba(239, 68, 68, 0.12);">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          </div>
          <h3 class="bookings-empty-heading" style="color: #EF4444;">Network Error</h3>
          <p class="bookings-empty-desc">Network connection failed while fetching your bookings.</p>
          <button type="button" class="bookings-btn bookings-btn-primary" onclick="window.location.reload()">
            <span>Retry</span>
          </button>
        </div>
      `;
    }
  };

  // Filter Buttons
  document.querySelectorAll(".booking-filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".booking-filter-btn").forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      btn.scrollIntoView({ block: "nearest", inline: "nearest" });
      currentFilter = btn.getAttribute("data-filter");
      renderList();
    });
  });

  loadData();

  // Background auto-refresh polling (every 4s) so cash confirmations and completions update in real time
  const pollTimer = setInterval(() => {
    const currentContainer = document.getElementById("bookings-list-container");
    if (!currentContainer) {
      clearInterval(pollTimer);
      return;
    }
    // Do not disrupt user while interacting with review modal
    if (reviewModal && reviewModal.style.display === "flex") {
      return;
    }
    loadData();
  }, 4000);
}

// ==========================================
// 2. UPCOMING RIDES PAGE
// ==========================================
export function renderUpcomingRidesPage() {
  if (!isAuthenticated()) {
    return `
      <section class="section text-center" style="padding: 4rem 1rem;">
        <div class="container" style="max-width: 500px;">
          <h2>${t("auth_required_title") || "Authentication Required"}</h2>
          <p style="margin: 1rem 0 1.5rem;">${t("auth_required_desc") || "Please log in to view upcoming rides."}</p>
          <a href="#/login" class="btn btn-primary">${t("nav_login") || "Log In"}</a>
        </div>
      </section>
    `;
  }

  return `
    <div class="passenger-upcoming-page" style="padding: 1.5rem 0 3rem; font-family: 'Inter', sans-serif;">
      <div class="container" style="max-width: 1040px; margin: 0 auto; padding: 0 1rem;">
        
        <!-- Compact Page Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0; line-height: 1.25;">
              ${t("nav_upcoming_rides") || "Upcoming Rides"}
            </h1>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <a href="#/find-ride" class="bookings-btn bookings-btn-primary" style="height: 38px; padding: 0 16px; font-size: 13px; font-weight: 600; border-radius: 9px; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; background: #55B4F0; color: #ffffff; border: none; box-shadow: 0 2px 8px rgba(85, 180, 240, 0.25);">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <span>Book Another Ride</span>
            </a>
          </div>
        </div>

        <div id="upcoming-rides-container">
          <div class="bookings-loading-card" style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 40px; text-align: center; color: var(--text-muted);">
            <div class="bookings-spinner"></div>
            <span style="margin-top: 10px; display: block; font-size: 14px;">Checking upcoming rides...</span>
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initUpcomingRidesEvents() {
  const container = document.getElementById("upcoming-rides-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const requests = data.passenger_requests || [];
      const upcoming = requests.filter(r => ["accepted", "confirmed", "started"].includes(r.status));

      if (upcoming.length === 0) {
        container.innerHTML = `
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 44px 24px; text-align: center; max-width: 440px; margin: 20px auto; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            </div>
            <h3 style="font-size: 17px; font-weight: 600; color: var(--text-main); margin: 0 0 6px 0;">No Upcoming Rides</h3>
            <p style="font-size: 13px; color: var(--text-muted); margin: 0 0 18px 0; line-height: 1.45;"></p>
            <a href="#/find-ride" style="height: 38px; padding: 0 18px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #ffffff; text-decoration: none; border-radius: 9px; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(85, 180, 240, 0.25);">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <span>Find a Ride</span>
            </a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          ${upcoming.map(req => {
            const ride = req.ride || {};
            const depDate = ride.departure_time ? new Date(ride.departure_time) : null;
            return `
              <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 20px 22px; box-shadow: 0 1px 3px rgba(0,0,0,0.03); transition: border-color 0.15s ease;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap;">
                      <span style="font-size: 11px; font-weight: 600; background: var(--bg-subtle); color: var(--text-muted); padding: 3px 8px; border-radius: 6px; border: 1px solid var(--border-subtle);">
                        ${ride.corridor || "Campus Corridor"}
                      </span>
                      ${getBookingStatusBadge(req.status)}
                    </div>
                    <h3 style="font-size: 16px; font-weight: 700; color: var(--text-main); margin: 0 0 6px 0; line-height: 1.3;">
                      ${ride.origin} &rarr; ${ride.destination}
                    </h3>
                    <div style="font-size: 13px; color: var(--text-muted); display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
                      <span style="display: inline-flex; align-items: center; gap: 4px;">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        ${depDate ? `${depDate.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${depDate.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}` : 'Soon'}
                      </span>
                      <span>•</span>
                      <span>Fuel Share: <strong style="color: #16A36A;">৳${ride.contribution_bdt || 0}</strong></span>
                    </div>
                  </div>

                  <div style="display: flex; gap: 8px; align-items: center;">
                    <a href="#/live-map" style="height: 34px; padding: 0 14px; font-size: 12px; font-weight: 600; background: #55B4F0; color: #ffffff; text-decoration: none; border-radius: 8px; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 2px 6px rgba(85, 180, 240, 0.25);">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg>
                      <span>Track on Map</span>
                    </a>
                    <a href="#/safety-center" style="height: 34px; padding: 0 14px; font-size: 12px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); text-decoration: none; border-radius: 8px; display: inline-flex; align-items: center; gap: 5px;">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                      <span>Safety Guide</span>
                    </a>
                  </div>
                </div>

                <div style="background: var(--bg-subtle); padding: 10px 14px; border-radius: 8px; border: 1px solid var(--border-subtle); font-size: 12px; color: var(--text-muted); display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px;">
                  <div><strong style="color: var(--text-main);">Pickup Point:</strong> ${req.pickup_point || "Campus Point"}</div>
                  <div><strong style="color: var(--text-main);">Motorcycle:</strong> ${ride.rider?.motorcycle_model || "Campus Verified Bike"}</div>
                  <div><strong style="color: var(--text-main);">Helmet:</strong> Provided by Rider (Mandatory)</div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 30px; text-align: center; color: #EF4444; font-size: 13px;">Error loading upcoming rides.</div>`;
  }
}

// ==========================================
// 3. RIDE HISTORY PAGE
// ==========================================
export function renderRideHistoryPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-history-page" style="padding: 1.5rem 0 3rem; font-family: 'Inter', sans-serif;">
      <div class="container" style="max-width: 1040px; margin: 0 auto; padding: 0 1rem;">
        
        <!-- Compact Page Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 4px 0; line-height: 1.25;">
              ${t("nav_ride_history") || "Ride History"}
            </h1>
            <p style="font-size: 13px; color: var(--text-muted); margin: 0;"></p>
          </div>
        </div>

        <div id="ride-history-container">
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 40px; text-align: center; color: var(--text-muted);">
            <div class="bookings-spinner"></div>
            <span style="margin-top: 10px; display: block; font-size: 14px;">Loading past trips...</span>
          </div>
        </div>

      </div>
    </div>
  `;
}

export async function initRideHistoryEvents() {
  const container = document.getElementById("ride-history-container");
  if (!container) return;

  try {
    const res = await fetchWithAuth("/api/v1/my-rides");
    if (res.ok) {
      const data = await res.json();
      const requests = data.passenger_requests || [];
      const history = requests.filter(r => ["completed", "cancelled", "declined"].includes(r.status));

      if (history.length === 0) {
        container.innerHTML = `
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 44px 24px; text-align: center; max-width: 440px; margin: 20px auto; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);">
            <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 8 12 12 14 14"></polyline><path d="M3.05 11a9 9 0 0 1 .5-2m-.5 2h4m-4 0V7"></path></svg>
            </div>
            <h3 style="font-size: 17px; font-weight: 600; color: var(--text-main); margin: 0 0 16px 0;">No Past Trips Yet</h3>
            <a href="#/find-ride" style="height: 38px; padding: 0 18px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #ffffff; text-decoration: none; border-radius: 9px; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(85, 180, 240, 0.25);">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <span>Find a Ride</span>
            </a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="vc-timeline-list">
          ${history.map(req => {
            const ride = req.ride || {};
            const depDate = ride.departure_time ? new Date(ride.departure_time) : null;
            const cardHtml = `
              <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px; margin-bottom: 8px;">
                  <div>
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px; flex-wrap: wrap;">
                      <span style="font-size: 11px; font-weight: 600; background: var(--bg-subtle); color: var(--text-muted); padding: 3px 8px; border-radius: 6px; border: 1px solid var(--border-subtle);">
                        ${ride.corridor || "Corridor"}
                      </span>
                      ${getBookingStatusBadge(req.status)}
                    </div>
                    <h3 style="font-size: 15px; font-weight: 700; color: var(--text-main); margin: 0 0 4px 0;">
                      ${ride.origin || "Pickup"} &rarr; ${ride.destination || "Destination"}
                    </h3>
                    <div style="font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                      <span>Date: <strong style="color: var(--text-main);">${depDate ? depDate.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : 'Past Trip'}</strong></span>
                      <span>•</span>
                      <span>Fuel Contribution: <strong style="color: #16A36A;">৳${ride.contribution_bdt || 0}</strong></span>
                      ${req.pickup_point ? `<span>•</span><span>Pickup: ${req.pickup_point}</span>` : ""}
                    </div>
                  </div>

                  <div>
                    ${req.status === "completed" ? `
                      <a href="#/my-reviews" style="height: 32px; padding: 0 12px; font-size: 12px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); border-radius: 8px; text-decoration: none; display: inline-flex; align-items: center; gap: 5px;">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        <span>Review Rider</span>
                      </a>
                    ` : ""}
                  </div>
                </div>

                ${req.cancellation_reason ? `
                  <div style="font-size: 12px; color: var(--text-muted); background: var(--bg-subtle); padding: 6px 10px; border-radius: 6px; margin-top: 6px;">
                    Reason: ${req.cancellation_reason}
                  </div>
                ` : ""}
              </div>
            `;
            return renderTimelineRow(ride.departure_time || req.created_at, req.status, cardHtml);
          }).join("")}
        </div>
      `;
    }
  } catch (e) {
    container.innerHTML = `<div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 30px; text-align: center; color: #EF4444; font-size: 13px;">Error loading ride history.</div>`;
  }
}

// ==========================================
// 4. SAVED ROUTES PAGE
// ==========================================
const DEFAULT_SAVED_ROUTES = [
  { id: "route-1", name: "Mirpur 10 ⇄ DIU Smart City", origin: "Mirpur 10", destination: "DIU Ashulia", corridor: "Mirpur - Ashulia" },
  { id: "route-2", name: "Dhanmondi 27 ⇄ DIU Ashulia", origin: "Dhanmondi 27", destination: "DIU Ashulia", corridor: "Dhanmondi - Ashulia" },
  { id: "route-3", name: "Uttara Sector 7 ⇄ DIU Ashulia", origin: "Uttara Sector 7", destination: "DIU Ashulia", corridor: "Uttara - Ashulia" },
];

export function renderSavedRoutesPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  return `
    <div class="passenger-saved-routes-page" style="padding: 1.5rem 0 3rem; font-family: 'Inter', sans-serif;">
      <div class="container" style="max-width: 1040px; margin: 0 auto; padding: 0 1rem;">
        
        <!-- Compact Page Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h1 style="font-size: 24px; font-weight: 700; color: var(--text-main); margin: 0 0 4px 0; line-height: 1.25;">
              ${t("nav_saved_routes") || "Saved Routes"}
            </h1>
            <p style="font-size: 13px; color: var(--text-muted); margin: 0;">
              Save your frequent campus corridors for instant ride discovery and matching.
            </p>
          </div>
          <button id="add-saved-route-btn" style="height: 38px; padding: 0 16px; font-size: 13px; font-weight: 600; border-radius: 9px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; background: #55B4F0; color: #ffffff; border: none; box-shadow: 0 2px 8px rgba(85, 180, 240, 0.25);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span>Save New Route</span>
          </button>
        </div>

        <div id="saved-route-alert" style="display: none; padding: 10px 14px; border-radius: 8px; margin-bottom: 1rem; font-size: 13px; font-weight: 500;"></div>

        <!-- Add Route Inline Card -->
        <div id="add-route-card" style="display: none; background: var(--bg-card); border: 1px solid #55B4F0; border-radius: 12px; padding: 20px; margin-bottom: 1.5rem; box-shadow: 0 4px 12px rgba(85, 180, 240, 0.1);">
          <h3 style="font-size: 15px; font-weight: 700; color: var(--text-main); margin: 0 0 12px 0;">Save a Frequent Corridor</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-bottom: 14px;">
            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 4px;">Route Label</label>
              <input type="text" id="route-name-input" placeholder="e.g. Daily Campus Morning" style="width: 100%; height: 38px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 4px;">Origin Point</label>
              <input type="text" id="route-origin-input" placeholder="e.g. Mirpur 10" style="width: 100%; height: 38px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
            </div>
            <div>
              <label style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 4px;">Destination Point</label>
              <input type="text" id="route-dest-input" placeholder="e.g. DIU Ashulia" style="width: 100%; height: 38px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); font-size: 13px; outline: none; box-sizing: border-box;">
            </div>
          </div>
          <div style="display: flex; gap: 8px; justify-content: flex-end;">
            <button id="cancel-route-btn" style="height: 34px; padding: 0 14px; font-size: 13px; font-weight: 600; background: var(--bg-card); color: var(--text-muted); border: 1px solid var(--border-subtle); border-radius: 8px; cursor: pointer;">Cancel</button>
            <button id="save-route-submit-btn" style="height: 34px; padding: 0 16px; font-size: 13px; font-weight: 600; background: #55B4F0; color: #ffffff; border: none; border-radius: 8px; cursor: pointer;">Save Route</button>
          </div>
        </div>

        <!-- Saved Routes Grid -->
        <div id="saved-routes-container"></div>
      </div>
    </div>
  `;
}

export function initSavedRoutesEvents() {
  const container = document.getElementById("saved-routes-container");
  const addBtn = document.getElementById("add-saved-route-btn");
  const addCard = document.getElementById("add-route-card");
  const cancelBtn = document.getElementById("cancel-route-btn");
  const saveSubmitBtn = document.getElementById("save-route-submit-btn");
  const alertEl = document.getElementById("saved-route-alert");

  if (!container) return;

  const showAlert = (msg, isErr = false) => {
    if (!alertEl) return;
    alertEl.style.display = "block";
    alertEl.style.background = isErr ? "#FEF2F2" : "#ECFDF5";
    alertEl.style.color = isErr ? "#EF4444" : "#16A36A";
    alertEl.style.border = `1px solid ${isErr ? '#FECACA' : '#D1FAE5'}`;
    alertEl.textContent = msg;
    setTimeout(() => { alertEl.style.display = "none"; }, 5000);
  };

  const fetchRoutes = async () => {
    try {
      const res = await fetchWithAuth("/api/v1/users/saved-routes");
      if (res.ok) {
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      }
      return DEFAULT_SAVED_ROUTES;
    } catch (e) {
      return DEFAULT_SAVED_ROUTES;
    }
  };

  const renderRoutes = async () => {
    container.innerHTML = `<div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 30px; text-align: center; color: var(--text-muted); font-size: 13px;">Loading saved routes...</div>`;
    const routes = await fetchRoutes();

    if (routes.length === 0) {
      container.innerHTML = `
        <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 44px 24px; text-align: center; max-width: 440px; margin: 20px auto; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);">
          <div style="width: 48px; height: 48px; border-radius: 12px; background: var(--bg-subtle); border: 1px solid var(--border-subtle); color: #55B4F0; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"></circle><path d="M9 19h8.5a4.5 4.5 0 0 0 0-9H15"></path><circle cx="18" cy="5" r="3"></circle><path d="M12 5H6a4 4 0 0 0 0 8h3"></path></svg>
          </div>
          <h3 style="font-size: 17px; font-weight: 600; color: var(--text-main); margin: 0 0 6px 0;">No Saved Routes</h3>
          <p style="font-size: 13px; color: var(--text-muted); margin: 0; line-height: 1.45;">
            Save your everyday university commute corridor to quickly search with 1 click.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 14px;">
        ${routes.map(r => `
          <div style="background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 18px 20px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <span style="font-size: 11px; font-weight: 600; background: rgba(2, 132, 199, 0.12); color: #0284C7; padding: 3px 8px; border-radius: 6px; border: 1px solid rgba(2, 132, 199, 0.25);">
                  Saved Corridor
                </span>
                <button class="delete-route-btn" data-id="${r.id}" style="background: none; border: none; cursor: pointer; color: #94A3B8; padding: 2px;" title="Delete Route">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
              </div>
              <h3 style="font-size: 15px; font-weight: 700; color: var(--text-main); margin: 0 0 6px 0;">
                ${r.name || `${r.origin} ⇄ ${r.destination}`}
              </h3>
              <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 14px; line-height: 1.45;">
                <span style="color: var(--text-main); font-weight: 600;">Origin:</span> ${r.origin}<br>
                <span style="color: var(--text-main); font-weight: 600;">Destination:</span> ${r.destination}
              </div>
            </div>

            <div style="display: flex; gap: 8px;">
              <a href="#/find-ride?origin=${encodeURIComponent(r.origin)}&destination=${encodeURIComponent(r.destination)}" style="flex: 1; height: 34px; font-size: 12px; font-weight: 600; background: #55B4F0; color: #ffffff; text-decoration: none; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; box-shadow: 0 2px 6px rgba(85, 180, 240, 0.2);">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <span>Find Rides Now</span>
              </a>
              <a href="#/live-map" style="height: 34px; padding: 0 12px; font-size: 12px; font-weight: 600; background: var(--bg-card); color: var(--text-main); border: 1px solid var(--border-subtle); border-radius: 8px; text-decoration: none; display: inline-flex; align-items: center; justify-content: center;">
                Map
              </a>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    // Attach delete handlers
    container.querySelectorAll(".delete-route-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        if (await modernConfirm("Remove this saved route shortcut?", "Remove Saved Route")) {
          try {
            await fetchWithAuth(`/api/v1/users/saved-routes/${id}`, { method: "DELETE" });
            showAlert("Saved route removed successfully.");
            renderRoutes();
          } catch (e) {
            showAlert("Could not delete route. Please try again.", true);
          }
        }
      });
    });
  };

  addBtn?.addEventListener("click", () => {
    if (addCard) addCard.style.display = addCard.style.display === "none" ? "block" : "none";
  });

  cancelBtn?.addEventListener("click", () => {
    if (addCard) addCard.style.display = "none";
  });

  saveSubmitBtn?.addEventListener("click", async () => {
    const name = document.getElementById("route-name-input")?.value?.trim();
    const origin = document.getElementById("route-origin-input")?.value?.trim();
    const destination = document.getElementById("route-dest-input")?.value?.trim();

    if (!origin || !destination) {
      showAlert("Origin and Destination are required.", true);
      return;
    }

    try {
      const res = await fetchWithAuth("/api/v1/users/saved-routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || `${origin} ⇄ ${destination}`,
          origin,
          destination,
          corridor: `${origin} - ${destination}`
        })
      });

      if (res.ok) {
        showAlert("Route saved successfully!");
        if (addCard) addCard.style.display = "none";
        document.getElementById("route-name-input").value = "";
        document.getElementById("route-origin-input").value = "";
        document.getElementById("route-dest-input").value = "";
        renderRoutes();
      } else {
        const err = await res.json().catch(() => ({}));
        showAlert(err.detail || "Failed to save route.", true);
      }
    } catch (e) {
      showAlert("Network error saving route.", true);
    }
  });

  renderRoutes();
}
