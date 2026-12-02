import { getUser, fetchWithAuth, isAuthenticated, getAppMode } from "../utils/auth.js";
import { buildApiUrl } from "../utils/api.js";
import { attachPlaceAutocomplete } from "../components/common/placeAutocomplete.js";

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getInitials(name) {
  if (!name) return "U";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

function resolveAvatarSrc(photo) {
  if (!photo || typeof photo !== "string") return "";
  const trimmed = photo.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") return "";
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  return buildApiUrl(trimmed.startsWith("/") ? trimmed : `/${trimmed}`);
}

function renderAvatarInner(photo, fullName) {
  const src = resolveAvatarSrc(photo);
  const initials = escapeHtml(getInitials(fullName));
  if (!src) return initials;
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(fullName || "User")}" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='inline-flex';" /><span class="dm-avatar-fallback" style="display:none; width:100%; height:100%; align-items:center; justify-content:center;">${initials}</span>`;
}

function formatChatTime(isoStr) {
  if (!isoStr) return "";
  try {
    const d = new Date(isoStr.endsWith("Z") ? isoStr : `${isoStr}Z`);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return "";
  }
}

function formatPreviewText(text) {
  if (!text) return "";
  if (text.startsWith("[LOCATION:") && text.endsWith("]")) {
    const inner = text.slice(10, -1);
    const parts = inner.split("|");
    return `📍 ${parts[1] || "Shared location"}`;
  }
  if (text.startsWith("[LOCATION_LINK:") && text.endsWith("]")) {
    const inner = text.slice(15, -1);
    const parts = inner.split("|");
    return `📍 ${parts[1] || "Shared location link"}`;
  }
  return text;
}

function renderMessageContent(text) {
  if (text && text.startsWith("[LOCATION:") && text.endsWith("]")) {
    const inner = text.slice(10, -1);
    const [coordsPart, labelPart] = inner.split("|");
    const [lat, lng] = (coordsPart || "").split(",").map((s) => s.trim());
    const mapsUrl = lat && lng ? `https://www.google.com/maps?q=${encodeURIComponent(lat)},${encodeURIComponent(lng)}` : "#";
    return `
      <div style="display:flex; flex-direction:column; gap:6px;">
        <div style="display:flex; align-items:center; gap:6px; font-weight:700;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          <span>${escapeHtml(labelPart || "Live Location")}</span>
        </div>
        ${lat && lng ? `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px; font-weight:600; text-decoration:underline; color:inherit; opacity:0.95;">Open in Google Maps ↗</a>` : ""}
      </div>
    `;
  }
  if (text && text.startsWith("[LOCATION_LINK:") && text.endsWith("]")) {
    const inner = text.slice(15, -1);
    const sepIdx = inner.indexOf("|");
    const rawUrl = sepIdx >= 0 ? inner.slice(0, sepIdx).trim() : inner.trim();
    const labelPart = sepIdx >= 0 ? inner.slice(sepIdx + 1).trim() : "Shared Location";
    const safeUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rawUrl)}`;
    return `
      <div style="display:flex; flex-direction:column; gap:6px;">
        <div style="display:flex; align-items:center; gap:6px; font-weight:700;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          <span>${escapeHtml(labelPart || "Shared Location")}</span>
        </div>
        <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px; font-weight:600; text-decoration:underline; color:inherit; opacity:0.95;">Open location link ↗</a>
      </div>
    `;
  }
  return escapeHtml(text || "");
}

export function renderMessagesPage() {
  if (!isAuthenticated()) {
    return `<section class="section text-center" style="padding: 4rem 1rem;"><h2>Authentication Required</h2><a href="#/login" class="btn btn-primary" style="margin-top: 1rem;">Log In</a></section>`;
  }

  const user = getUser() || {};
  const isRider = Boolean(user.is_rider || getAppMode() === "rider");
  const accent = isRider ? "#f97316" : "#0ea5e9";
  const accentDark = isRider ? "#ea580c" : "#0284c7";
  const accentSoft = isRider ? "rgba(249, 115, 22, 0.1)" : "rgba(14, 165, 233, 0.1)";

  return `
    <style>
      .user-main-wrapper:has(.dm-page) {
        overflow: hidden !important;
      }
      #user-content-area:has(.dm-page) {
        padding: 0 !important;
        display: flex !important;
        flex-direction: column !important;
        min-height: 0 !important;
        overflow: hidden !important;
      }
      .dm-page {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        width: 100%;
        flex: 1 1 auto;
        height: 100%;
        min-height: 0;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
      }
      .dm-shell {
        display: grid;
        grid-template-columns: 330px minmax(0, 1fr);
        background: var(--bg-card);
        border: none;
        border-radius: 0;
        box-shadow: none;
        overflow: hidden;
        flex: 1;
        height: 100%;
        min-height: 0;
      }
      .dm-sidebar {
        border-right: 1px solid var(--border-subtle);
        display: flex;
        flex-direction: column;
        min-height: 0;
        background: var(--bg-card);
      }
      .dm-sidebar-top {
        padding: 14px;
        border-bottom: 1px solid var(--border-subtle);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .dm-search-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .dm-search-wrap svg {
        position: absolute;
        left: 11px;
        color: var(--text-muted);
        pointer-events: none;
      }
      .dm-search-input {
        width: 100%;
        height: 38px;
        padding: 0 12px 0 34px;
        border-radius: 999px;
        border: 1px solid var(--border-subtle);
        background: var(--bg-subtle);
        color: var(--text-main);
        font-size: 12.5px;
        outline: none;
      }
      .dm-search-input:focus {
        border-color: ${accent};
        background: var(--bg-card);
      }
      .dm-filter-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .dm-filter-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 11px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        border: 1px solid var(--border-subtle);
        background: var(--bg-card);
        color: var(--text-muted);
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .dm-filter-pill.active {
        background: ${accent};
        border-color: ${accent};
        color: #ffffff;
      }
      .dm-unread-badge {
        background: #ef4444;
        color: #ffffff;
        font-size: 10px;
        font-weight: 800;
        padding: 1px 6px;
        border-radius: 999px;
      }
      .dm-conv-list {
        flex: 1;
        overflow-y: auto;
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .dm-section-label {
        font-size: 10.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--text-muted);
        padding: 10px 10px 4px;
      }
      .dm-conv-item {
        display: flex;
        align-items: center;
        gap: 11px;
        padding: 10px 11px;
        border-radius: 12px;
        border: 1px solid transparent;
        cursor: pointer;
        transition: all 0.15s ease;
        text-align: left;
        background: transparent;
        width: 100%;
      }
      .dm-conv-item:hover {
        background: var(--bg-subtle);
      }
      .dm-conv-item.active {
        background: ${accentSoft};
        border-color: ${accent};
      }
      .dm-avatar {
        position: relative;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: linear-gradient(135deg, ${accent}, ${accentDark});
        color: #ffffff;
        font-size: 13px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .dm-avatar img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
        display: block;
      }
      .dm-online-dot {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #10b981;
        border: 2px solid var(--bg-card);
      }
      .dm-conv-meta {
        flex: 1;
        min-width: 0;
      }
      .dm-conv-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
        margin-bottom: 2px;
      }
      .dm-conv-name {
        font-size: 13.5px;
        font-weight: 700;
        color: var(--text-main);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .dm-conv-item.active .dm-conv-name {
        color: ${accentDark};
      }
      .dm-conv-time {
        font-size: 10.5px;
        color: var(--text-muted);
        flex-shrink: 0;
      }
      .dm-conv-bottom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
      }
      .dm-conv-preview {
        font-size: 12px;
        color: var(--text-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .dm-main {
        display: flex;
        flex-direction: column;
        min-height: 0;
        background: var(--bg-subtle);
      }
      .dm-chat-header {
        background: var(--bg-card);
        border-bottom: 1px solid var(--border-subtle);
        padding: 12px 18px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .dm-peer-info {
        display: flex;
        align-items: center;
        gap: 11px;
        min-width: 0;
      }
      .dm-peer-name {
        font-size: 14.5px;
        font-weight: 700;
        color: var(--text-main);
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .dm-peer-sub {
        font-size: 11.5px;
        color: var(--text-muted);
      }
      .dm-header-actions {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .dm-icon-btn {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        border: 1px solid var(--border-subtle);
        background: var(--bg-card);
        color: var(--text-main);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .dm-icon-btn.primary {
        background: ${accent};
        border-color: ${accent};
        color: #ffffff;
      }
      .dm-messages-body {
        flex: 1;
        overflow-y: auto;
        padding: 18px 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .dm-msg-row {
        display: flex;
        align-items: flex-end;
        gap: 8px;
        max-width: 75%;
      }
      .dm-msg-row.outgoing {
        align-self: flex-end;
        flex-direction: row-reverse;
      }
      .dm-msg-row.incoming {
        align-self: flex-start;
      }
      .dm-msg-mini-avatar {
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: linear-gradient(135deg, ${accent}, ${accentDark});
        color: #ffffff;
        font-size: 10px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        margin-bottom: 16px;
        overflow: hidden;
      }
      .dm-msg-mini-avatar img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        object-fit: cover;
        display: block;
      }
      .dm-bubble-wrap {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .dm-msg-row.outgoing .dm-bubble-wrap {
        align-items: flex-end;
      }
      .dm-bubble {
        padding: 10px 14px;
        border-radius: 14px;
        font-size: 13.5px;
        line-height: 1.45;
        word-break: break-word;
      }
      .dm-msg-row.incoming .dm-bubble {
        background: var(--bg-card);
        color: var(--text-main);
        border: 1px solid var(--border-subtle);
        border-bottom-left-radius: 4px;
      }
      .dm-msg-row.outgoing .dm-bubble {
        background: ${accent};
        color: #ffffff;
        border-bottom-right-radius: 4px;
      }
      .dm-msg-time {
        font-size: 10.5px;
        color: var(--text-muted);
      }
      .dm-composer {
        position: relative;
        background: var(--bg-card);
        border-top: 1px solid var(--border-subtle);
        padding: 10px 14px;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .dm-quick-btn {
        background: transparent;
        border: none;
        color: var(--text-muted);
        width: 32px;
        height: 32px;
        border-radius: 8px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      .dm-quick-btn:hover {
        background: var(--bg-subtle);
        color: ${accent};
      }
      .dm-input {
        flex: 1;
        height: 40px;
        border-radius: 999px;
        border: 1px solid var(--border-subtle);
        background: var(--bg-subtle);
        color: var(--text-main);
        padding: 0 16px;
        font-size: 13.5px;
        outline: none;
        font-family: inherit;
      }
      .dm-input:focus {
        border-color: ${accent};
        background: var(--bg-card);
      }
      .dm-send-btn {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: none;
        background: ${accent};
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        transition: transform 0.12s ease;
      }
      .dm-send-btn:hover {
        background: ${accentDark};
        transform: scale(1.04);
      }
      .dm-quick-popover {
        display: none;
        position: absolute;
        bottom: 58px;
        left: 14px;
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(15, 23, 42, 0.14);
        padding: 8px;
        gap: 6px;
        flex-wrap: wrap;
        max-width: 320px;
        z-index: 20;
      }
      .dm-quick-chip {
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid var(--border-subtle);
        background: var(--bg-subtle);
        color: var(--text-main);
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .dm-quick-chip:hover {
        border-color: ${accent};
        color: ${accent};
      }
      #dm-location-popover .place-autocomplete-dropdown {
        position: static !important;
        margin-top: 8px !important;
        max-height: 170px !important;
        overflow-y: auto !important;
        box-shadow: none !important;
        border-radius: 10px !important;
        width: 100% !important;
      }
      @media (max-width: 860px) {
        #user-content-area:has(.dm-page) {
          overflow-y: auto !important;
        }
        .dm-shell {
          grid-template-columns: 1fr;
          height: auto;
          min-height: 580px;
        }
        .dm-sidebar {
          max-height: 250px;
          border-right: none;
          border-bottom: 1px solid var(--border-subtle);
        }
        .dm-messages-body {
          min-height: 300px;
          max-height: 360px;
        }
      }
    </style>

    <div class="dm-page">
      <div class="dm-shell">
        <!-- Left Sidebar: Conversations & Contacts -->
        <div class="dm-sidebar">
          <div class="dm-sidebar-top">
            <div class="dm-search-wrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <input type="text" id="dm-search-input" class="dm-search-input" placeholder="Search messages, riders or students..." autocomplete="off" />
            </div>
            <div class="dm-filter-row">
              <button type="button" class="dm-filter-pill active" data-filter="all" id="dm-filter-all">
                All Chats <span id="dm-all-count">0</span>
              </button>
              <button type="button" class="dm-filter-pill" data-filter="unread" id="dm-filter-unread">
                Unread <span class="dm-unread-badge" id="dm-unread-count" style="display:none;">0</span>
              </button>
              <button type="button" class="dm-filter-pill" data-filter="riders" id="dm-filter-riders">
                Riders
              </button>
            </div>
          </div>
          <div class="dm-conv-list" id="dm-conv-list">
            <div style="padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 13px;">Loading chats...</div>
          </div>
        </div>

        <!-- Right Panel: Active Chat Thread -->
        <div class="dm-main">
          <div class="dm-chat-header" id="dm-chat-header">
            <div class="dm-peer-info">
              <div class="dm-avatar" id="dm-peer-avatar">--<span class="dm-online-dot"></span></div>
              <div>
                <div class="dm-peer-name" id="dm-peer-name">Select a conversation</div>
                <div class="dm-peer-sub" id="dm-peer-sub">Choose a rider or student on the left to start chatting</div>
              </div>
            </div>
            <div class="dm-header-actions" style="position: relative;">
              <button type="button" id="dm-call-btn" class="dm-icon-btn primary" title="Call">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              </button>
              <div id="dm-call-popover" style="display: none; position: absolute; top: 44px; right: 0; width: 265px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: 14px; box-shadow: 0 14px 32px rgba(15, 23, 42, 0.16); padding: 14px; z-index: 40; flex-direction: column; gap: 10px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <span id="dm-call-peer-label" style="font-size: 12px; font-weight: 700; color: var(--text-muted);">Contact Number</span>
                  <button type="button" id="dm-call-close" style="background: none; border: none; color: var(--text-muted); font-size: 16px; cursor: pointer; line-height: 1;">&times;</button>
                </div>
                <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 12px; border-radius: 10px; background: var(--bg-subtle); border: 1px solid var(--border-subtle);">
                  <span id="dm-call-number" style="font-size: 13.5px; font-weight: 700; color: var(--text-main); letter-spacing: 0.02em;">Not available</span>
                  <button type="button" id="dm-copy-phone-btn" title="Copy number" style="background: transparent; border: none; color: var(--text-muted); cursor: pointer; padding: 4px; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                  </button>
                </div>
                <a id="dm-direct-call-link" href="#" style="display: inline-flex; align-items: center; justify-content: center; gap: 6px; width: 100%; height: 36px; border-radius: 9px; background: ${accent}; color: #ffffff; font-size: 12.5px; font-weight: 700; text-decoration: none;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  <span>Call Now</span>
                </a>
              </div>
            </div>
          </div>

          <div class="dm-messages-body" id="dm-messages-body">
            <div style="margin: auto; text-align: center; color: var(--text-muted); font-size: 13px;">
              Select a conversation to view messages.
            </div>
          </div>

          <form class="dm-composer" id="dm-composer-form">
            <div id="dm-location-popover" style="display:none; position:absolute; bottom:62px; left:14px; width:310px; max-width:calc(100vw - 48px); background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:14px; box-shadow:0 14px 32px rgba(15,23,42,0.16); padding:12px; z-index:30; flex-direction:column; gap:10px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:12.5px; font-weight:700; color:var(--text-main);">Share Location</span>
                <button type="button" id="dm-loc-close" style="background:none; border:none; color:var(--text-muted); font-size:16px; cursor:pointer; line-height:1;">&times;</button>
              </div>
              <button type="button" id="dm-loc-current-btn" style="display:flex; align-items:center; gap:8px; width:100%; padding:9px 12px; border-radius:10px; border:1px solid var(--border-subtle); background:var(--bg-subtle); color:var(--text-main); font-size:12.5px; font-weight:600; cursor:pointer; text-align:left;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="${accent}" stroke-width="2.2"><circle cx="12" cy="12" r="3"></circle><path d="M12 2v3M12 19v3M2 12h3M19 12h3"></path><circle cx="12" cy="12" r="8" opacity="0.3"></circle></svg>
                <span id="dm-loc-current-label">Send My Current GPS Location</span>
              </button>
              <div style="position:relative; display:flex; flex-direction:column;">
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <input type="text" id="dm-loc-search-input" placeholder="Search place or paste map link..." autocomplete="off" style="flex:1; height:36px; padding:0 10px; border-radius:9px; border:1px solid var(--border-subtle); background:var(--bg-subtle); color:var(--text-main); font-size:12px; outline:none;" />
                  <button type="button" id="dm-loc-send-custom" style="height:36px; padding:0 12px; border-radius:9px; border:none; background:${accent}; color:#fff; font-size:12px; font-weight:700; cursor:pointer; flex-shrink:0;">Send</button>
                </div>
              </div>
            </div>
            <div class="dm-quick-popover" id="dm-quick-popover">
              <button type="button" class="dm-quick-chip" data-text="I'm at the main gate.">I'm at main gate</button>
              <button type="button" class="dm-quick-chip" data-text="On my way, 5 mins!">On my way, 5 mins!</button>
              <button type="button" class="dm-quick-chip" data-text="Is the seat still available?">Seat available?</button>
              <button type="button" class="dm-quick-chip" data-text="Thank you!">Thank you!</button>
              <button type="button" class="dm-quick-chip" data-text="👍">👍</button>
            </div>
            <button type="button" class="dm-quick-btn" id="dm-location-btn" title="Share location">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            </button>
            <button type="button" class="dm-quick-btn" id="dm-quick-toggle" title="Quick replies">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>
            </button>
            <input type="text" id="dm-message-input" class="dm-input" placeholder="Type a message..." autocomplete="off" />
            <button type="submit" class="dm-send-btn" id="dm-send-btn" title="Send message">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
}

let dmPollTimer = null;

export function initMessagesEvents() {
  if (dmPollTimer) {
    clearInterval(dmPollTimer);
    dmPollTimer = null;
  }

  let currentUserId = null;
  let currentUserProfile = getUser() || null;
  let conversations = [];
  let contacts = [];
  let activePeerId = null;
  let activePeer = null;
  let activeFilter = "all";
  let searchTerm = "";

  const convListEl = document.getElementById("dm-conv-list");
  const messagesBodyEl = document.getElementById("dm-messages-body");
  const peerAvatarEl = document.getElementById("dm-peer-avatar");
  const peerNameEl = document.getElementById("dm-peer-name");
  const peerSubEl = document.getElementById("dm-peer-sub");
  const searchInput = document.getElementById("dm-search-input");
  const msgInput = document.getElementById("dm-message-input");
  const formEl = document.getElementById("dm-composer-form");
  const quickPopover = document.getElementById("dm-quick-popover");

  const formatRoleLabelHtml = (roleLabel, fallback = "Student") => {
    const raw = roleLabel || fallback;
    const lower = String(raw).toLowerCase();
    if (lower === "rider" || lower === "passenger") {
      return `<strong style="font-weight: 700;">${escapeHtml(raw)}</strong>`;
    }
    return escapeHtml(raw);
  };

  const renderSidebarList = () => {
    if (!convListEl) return;

    const totalUnread = conversations.reduce((acc, c) => acc + (c.unread_count || 0), 0);
    const allCountEl = document.getElementById("dm-all-count");
    const unreadBadgeEl = document.getElementById("dm-unread-count");
    if (allCountEl) allCountEl.textContent = String(conversations.length);
    if (unreadBadgeEl) {
      unreadBadgeEl.textContent = String(totalUnread);
      unreadBadgeEl.style.display = totalUnread > 0 ? "inline-block" : "none";
    }

    const q = searchTerm.trim().toLowerCase();
    const convIds = new Set(conversations.map((c) => c.user_id));

    let filteredConvs = conversations.filter((c) => {
      if (activeFilter === "unread" && (!c.unread_count || c.unread_count === 0)) return false;
      if (activeFilter === "riders" && !c.is_rider) return false;
      if (q && !(c.full_name || "").toLowerCase().includes(q) && !(c.last_message || "").toLowerCase().includes(q)) return false;
      return true;
    });

    let otherContacts = contacts.filter((u) => {
      if (convIds.has(u.user_id)) return false;
      if (activeFilter === "unread") return false;
      if (activeFilter === "riders" && !u.is_rider) return false;
      if (q && !(u.full_name || "").toLowerCase().includes(q)) return false;
      return true;
    });

    const renderItem = (person, isConv) => {
      const isActive = person.user_id === activePeerId;
      const previewHtml = isConv
        ? escapeHtml(formatPreviewText(person.last_message))
        : `${formatRoleLabelHtml(person.role_label)} • ${escapeHtml(person.university_code || "DIU")}`;
      const timeStr = isConv ? formatChatTime(person.last_message_at) : "Start chat";
      const unreadHtml = person.unread_count > 0 ? `<span class="dm-unread-badge">${person.unread_count}</span>` : "";
      const avatarInner = renderAvatarInner(
        person.profile_photo || person.avatar_url || person.photo_url,
        person.full_name
      );

      return `
        <button type="button" class="dm-conv-item ${isActive ? "active" : ""}" data-peer-id="${person.user_id}">
          <div class="dm-avatar">
            ${avatarInner}
            <span class="dm-online-dot"></span>
          </div>
          <div class="dm-conv-meta">
            <div class="dm-conv-top">
              <span class="dm-conv-name">${escapeHtml(person.full_name)}</span>
              <span class="dm-conv-time">${escapeHtml(timeStr)}</span>
            </div>
            <div class="dm-conv-bottom">
              <span class="dm-conv-preview">${previewHtml}</span>
              ${unreadHtml}
            </div>
          </div>
        </button>
      `;
    };

    let html = "";
    if (filteredConvs.length > 0) {
      html += filteredConvs.map((c) => renderItem(c, true)).join("");
    }
    if (otherContacts.length > 0) {
      html += `<div class="dm-section-label">Start New Chat</div>`;
      html += otherContacts.map((u) => renderItem(u, false)).join("");
    }
    if (!html) {
      html = `<div style="padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 12.5px;">No matching conversations found.</div>`;
    }

    convListEl.innerHTML = html;
    convListEl.querySelectorAll(".dm-conv-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = parseInt(btn.getAttribute("data-peer-id"), 10);
        if (pid) selectPeer(pid);
      });
    });
  };

  const loadThread = async (peerId, scrollToBottom = true) => {
    if (!peerId || !messagesBodyEl) return;
    try {
      const res = await fetchWithAuth(`/api/v1/messages/thread/${peerId}`);
      if (!res.ok) return;
      const data = await res.json();
      const peer = data.peer || {};
      if (data.current_user) {
        currentUserProfile = { ...(currentUserProfile || {}), ...data.current_user };
      }
      const existingConv = conversations.find((c) => c.user_id === peerId);
      const existingContact = contacts.find((c) => c.user_id === peerId);
      const resolvedPeerPhoto =
        peer.profile_photo ||
        peer.avatar_url ||
        peer.photo_url ||
        existingConv?.profile_photo ||
        existingContact?.profile_photo ||
        null;
      activePeer = {
        ...(existingConv || existingContact || {}),
        ...peer,
        profile_photo: resolvedPeerPhoto,
        phone: peer.phone || existingConv?.phone || existingContact?.phone || "",
      };
      const msgs = data.messages || [];
      if (callPopover && callPopover.style.display === "flex") {
        updateCallPopover();
      }

      if (peerAvatarEl) {
        peerAvatarEl.innerHTML = `${renderAvatarInner(resolvedPeerPhoto, activePeer.full_name)}<span class="dm-online-dot"></span>`;
      }
      if (peerNameEl) {
        peerNameEl.innerHTML = `${escapeHtml(activePeer.full_name || "User")} <span style="width:7px;height:7px;border-radius:50%;background:#10b981;display:inline-block;"></span>`;
      }
      if (peerSubEl) {
        peerSubEl.innerHTML = `${formatRoleLabelHtml(activePeer.role_label)} • ${escapeHtml(activePeer.university_code || "DIU")} • Online`;
      }

      const selfObj = currentUserProfile || getUser() || {};
      const selfPhoto = selfObj.profile_photo || selfObj.avatar_url || selfObj.photo_url || null;
      const selfName = selfObj.full_name || "You";

      if (msgs.length === 0) {
        messagesBodyEl.innerHTML = `
          <div style="margin: auto; text-align: center; color: var(--text-muted); font-size: 13px;">
            No messages yet with <strong>${escapeHtml(activePeer.full_name)}</strong>. Say hello!
          </div>
        `;
      } else {
        messagesBodyEl.innerHTML = msgs
          .map((m) => {
            const isOut = m.sender_id === currentUserId;
            const msgAvatarHtml = isOut
              ? `<div class="dm-msg-mini-avatar">${renderAvatarInner(selfPhoto, selfName)}</div>`
              : `<div class="dm-msg-mini-avatar">${renderAvatarInner(resolvedPeerPhoto, activePeer.full_name)}</div>`;
            return `
              <div class="dm-msg-row ${isOut ? "outgoing" : "incoming"}">
                ${msgAvatarHtml}
                <div class="dm-bubble-wrap">
                  <div class="dm-bubble">${renderMessageContent(m.content)}</div>
                  <div class="dm-msg-time">${escapeHtml(formatChatTime(m.created_at))}${isOut ? " ✓✓" : ""}</div>
                </div>
              </div>
            `;
          })
          .join("");
        if (scrollToBottom) {
          messagesBodyEl.scrollTop = messagesBodyEl.scrollHeight;
        }
      }
    } catch (e) {
      // ignore transient network errors during poll
    }
  };

  const selectPeer = async (peerId) => {
    activePeerId = peerId;
    const conv = conversations.find((c) => c.user_id === peerId);
    const contact = contacts.find((c) => c.user_id === peerId);
    activePeer = conv || contact || activePeer;
    if (conv) conv.unread_count = 0;
    if (activePeer && peerAvatarEl) {
      peerAvatarEl.innerHTML = `${renderAvatarInner(activePeer.profile_photo || activePeer.avatar_url || activePeer.photo_url, activePeer.full_name)}<span class="dm-online-dot"></span>`;
    }
    if (activePeer && peerNameEl) {
      peerNameEl.innerHTML = `${escapeHtml(activePeer.full_name || "User")} <span style="width:7px;height:7px;border-radius:50%;background:#10b981;display:inline-block;"></span>`;
    }
    if (activePeer && peerSubEl) {
      peerSubEl.innerHTML = `${formatRoleLabelHtml(activePeer.role_label)} • ${escapeHtml(activePeer.university_code || "DIU")} • Online`;
    }
    renderSidebarList();
    await loadThread(peerId, true);
  };

  const loadConversations = async (initial = false) => {
    try {
      const res = await fetchWithAuth("/api/v1/messages/conversations");
      if (!res.ok) return;
      const data = await res.json();
      currentUserId = data.current_user_id;
      if (data.current_user) {
        currentUserProfile = { ...(currentUserProfile || {}), ...data.current_user };
      }
      conversations = data.conversations || [];
      contacts = data.contacts || [];

      if (initial && !activePeerId) {
        const firstPeer = conversations[0] || contacts[0];
        if (firstPeer) {
          activePeerId = firstPeer.user_id;
          activePeer = firstPeer;
          renderSidebarList();
          await loadThread(activePeerId, true);
        }
      }
      renderSidebarList();
    } catch (e) {
      // ignore
    }
  };

  const sendMessage = async (text) => {
    if (!activePeerId || !text || !text.trim()) return;
    try {
      const res = await fetchWithAuth("/api/v1/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipient_id: activePeerId, content: text.trim() }),
      });
      if (res.ok) {
        if (msgInput) msgInput.value = "";
        await loadThread(activePeerId, true);
        await loadConversations(false);
      }
    } catch (e) {
      // ignore
    }
  };

  formEl?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (msgInput?.value) sendMessage(msgInput.value);
  });

  searchInput?.addEventListener("input", (e) => {
    searchTerm = e.target.value || "";
    renderSidebarList();
  });

  document.querySelectorAll(".dm-filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".dm-filter-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeFilter = pill.getAttribute("data-filter") || "all";
      renderSidebarList();
    });
  });

  const locPopover = document.getElementById("dm-location-popover");
  const locSearchInput = document.getElementById("dm-loc-search-input");
  const locCurrentBtn = document.getElementById("dm-loc-current-btn");
  const locCurrentLabel = document.getElementById("dm-loc-current-label");

  const toggleLocationPopover = (e) => {
    e?.stopPropagation();
    if (!locPopover) return;
    if (quickPopover) quickPopover.style.display = "none";
    const isOpen = locPopover.style.display === "flex";
    locPopover.style.display = isOpen ? "none" : "flex";
    if (!isOpen && locSearchInput) {
      setTimeout(() => locSearchInput.focus(), 50);
    }
  };

  if (locSearchInput) {
    attachPlaceAutocomplete(locSearchInput, {
      preferCampus: false,
      onSelect: (item) => {
        if (!activePeerId) return;
        if (item?.coordinates && item.coordinates.length >= 2) {
          sendMessage(`[LOCATION:${item.coordinates[1].toFixed(5)},${item.coordinates[0].toFixed(5)}|${item.name}]`);
        } else if (item?.name) {
          const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.name)}`;
          sendMessage(`[LOCATION_LINK:${url}|${item.name}]`);
        }
        locSearchInput.value = "";
        if (locPopover) locPopover.style.display = "none";
      },
    });
  }

  locCurrentBtn?.addEventListener("click", () => {
    if (!activePeerId) return;
    if (!navigator.geolocation) {
      sendMessage("[LOCATION:23.87670,90.32040|Daffodil International University (Main Gate)]");
      if (locPopover) locPopover.style.display = "none";
      return;
    }
    if (locCurrentLabel) locCurrentLabel.textContent = "Getting GPS location...";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (locCurrentLabel) locCurrentLabel.textContent = "Send My Current GPS Location";
        sendMessage(`[LOCATION:${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)}|Current Live Location]`);
        if (locPopover) locPopover.style.display = "none";
      },
      () => {
        if (locCurrentLabel) locCurrentLabel.textContent = "Send My Current GPS Location";
        sendMessage("[LOCATION:23.87670,90.32040|Daffodil International University (Main Gate)]");
        if (locPopover) locPopover.style.display = "none";
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  });

  document.getElementById("dm-loc-send-custom")?.addEventListener("click", () => {
    if (!activePeerId || !locSearchInput) return;
    const val = locSearchInput.value.trim();
    if (!val) return;
    if (/^https?:\/\//i.test(val)) {
      sendMessage(`[LOCATION_LINK:${val}|Shared Location Link]`);
    } else {
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(val)}`;
      sendMessage(`[LOCATION_LINK:${url}|${val}]`);
    }
    locSearchInput.value = "";
    if (locPopover) locPopover.style.display = "none";
  });

  document.getElementById("dm-loc-close")?.addEventListener("click", () => {
    if (locPopover) locPopover.style.display = "none";
  });

  const callBtn = document.getElementById("dm-call-btn");
  const callPopover = document.getElementById("dm-call-popover");
  const callCloseBtn = document.getElementById("dm-call-close");
  const callPeerLabel = document.getElementById("dm-call-peer-label");
  const callNumberEl = document.getElementById("dm-call-number");
  const copyPhoneBtn = document.getElementById("dm-copy-phone-btn");
  const directCallLink = document.getElementById("dm-direct-call-link");

  const updateCallPopover = () => {
    const convPeer = conversations.find((c) => c.user_id === activePeerId);
    const contactPeer = contacts.find((c) => c.user_id === activePeerId);
    const resolvedPeer = activePeer || convPeer || contactPeer || {};
    const rawPhone = resolvedPeer.phone || convPeer?.phone || contactPeer?.phone || "";
    const phone = String(rawPhone).trim();
    if (callPeerLabel) {
      callPeerLabel.textContent = resolvedPeer.full_name ? `${resolvedPeer.full_name} (${resolvedPeer.role_label || "User"})` : "Contact Number";
    }
    if (callNumberEl) {
      callNumberEl.textContent = phone || "No phone number on file";
    }
    if (copyPhoneBtn) {
      copyPhoneBtn.style.display = phone ? "inline-flex" : "none";
    }
    if (directCallLink) {
      if (phone) {
        directCallLink.href = `tel:${phone}`;
        directCallLink.style.display = "inline-flex";
      } else {
        directCallLink.href = "#";
        directCallLink.style.display = "none";
      }
    }
  };

  callBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!callPopover) return;
    updateCallPopover();
    callPopover.style.display = callPopover.style.display === "flex" ? "none" : "flex";
  });

  callCloseBtn?.addEventListener("click", () => {
    if (callPopover) callPopover.style.display = "none";
  });

  copyPhoneBtn?.addEventListener("click", async () => {
    const phone = activePeer?.phone ? String(activePeer.phone).trim() : "";
    if (!phone) return;
    try {
      await navigator.clipboard.writeText(phone);
      const origHtml = copyPhoneBtn.innerHTML;
      copyPhoneBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
      setTimeout(() => {
        copyPhoneBtn.innerHTML = origHtml;
      }, 1500);
    } catch (e) {
      // ignore clipboard error
    }
  });

  document.getElementById("dm-location-btn")?.addEventListener("click", toggleLocationPopover);

  document.getElementById("dm-quick-toggle")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (locPopover) locPopover.style.display = "none";
    if (!quickPopover) return;
    quickPopover.style.display = quickPopover.style.display === "flex" ? "none" : "flex";
  });

  document.querySelectorAll(".dm-quick-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const txt = chip.getAttribute("data-text");
      if (quickPopover) quickPopover.style.display = "none";
      if (txt) sendMessage(txt);
    });
  });

  document.addEventListener("click", (e) => {
    if (quickPopover && !quickPopover.contains(e.target) && !e.target.closest("#dm-quick-toggle")) {
      quickPopover.style.display = "none";
    }
    if (
      locPopover &&
      !locPopover.contains(e.target) &&
      !e.target.closest("#dm-location-btn") &&
      !e.target.closest(".place-autocomplete-dropdown")
    ) {
      locPopover.style.display = "none";
    }
    if (callPopover && !callPopover.contains(e.target) && !e.target.closest("#dm-call-btn")) {
      callPopover.style.display = "none";
    }
  });

  loadConversations(true);

  dmPollTimer = setInterval(() => {
    if (!window.location.hash.includes("messages")) {
      clearInterval(dmPollTimer);
      dmPollTimer = null;
      return;
    }
    loadConversations(false);
    if (activePeerId) loadThread(activePeerId, false);
  }, 3000);
}
