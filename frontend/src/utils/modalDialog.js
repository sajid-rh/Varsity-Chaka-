/**
 * Modern Custom Dialog Utilities
 * Replaces native browser alert(), confirm(), and prompt() dialogs
 * with sleek, themed, responsive rectangular modal windows.
 */

function ensureStyles() {
  if (document.getElementById("modern-modal-dialog-styles")) return;

  const styleEl = document.createElement("style");
  styleEl.id = "modern-modal-dialog-styles";
  styleEl.textContent = `
    @keyframes modernModalFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes modernModalScaleUp {
      from { opacity: 0; transform: scale(0.94) translateY(8px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
    .modern-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 100000;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(10, 15, 29, 0.65);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      padding: 1.25rem;
      animation: modernModalFadeIn 0.18s ease-out forwards;
    }
    .modern-modal-card {
      width: 100%;
      max-width: 440px;
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 1.5rem;
      box-shadow: 0 24px 48px -12px rgba(0, 0, 0, 0.28), 0 0 0 1px rgba(0, 0, 0, 0.04);
      animation: modernModalScaleUp 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      font-family: Inter, system-ui, -apple-system, sans-serif;
      box-sizing: border-box;
    }
    [data-theme="dark"] .modern-modal-card,
    html.dark .modern-modal-card,
    body.dark .modern-modal-card {
      background: #111827;
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.12);
      box-shadow: 0 28px 56px -12px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.08);
    }
    .modern-modal-header {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      margin-bottom: 0.75rem;
    }
    .modern-modal-icon {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .modern-modal-icon.info {
      background: rgba(2, 132, 199, 0.12);
      color: #0284c7;
    }
    .modern-modal-icon.danger {
      background: rgba(239, 68, 68, 0.12);
      color: #ef4444;
    }
    .modern-modal-title {
      font-size: 1.05rem;
      font-weight: 700;
      margin: 0;
      color: inherit;
      line-height: 1.35;
    }
    .modern-modal-body {
      font-size: 0.92rem;
      line-height: 1.55;
      color: #475569;
      margin: 0 0 1.25rem;
      white-space: pre-line;
      word-break: break-word;
    }
    [data-theme="dark"] .modern-modal-body,
    html.dark .modern-modal-body,
    body.dark .modern-modal-body {
      color: #94a3b8;
    }
    .modern-modal-input {
      width: 100%;
      padding: 0.75rem 0.9rem;
      font-size: 0.92rem;
      border-radius: 9px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: #0f172a;
      outline: none;
      box-sizing: border-box;
      margin: 0.5rem 0 1.25rem;
      font-family: inherit;
      transition: all 0.18s ease;
    }
    .modern-modal-input:focus {
      border-color: #0284c7;
      box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.22);
      background: #ffffff;
    }
    [data-theme="dark"] .modern-modal-input,
    html.dark .modern-modal-input {
      border-color: #374151;
      background: #1f2937;
      color: #f9fafb;
    }
    [data-theme="dark"] .modern-modal-input:focus,
    html.dark .modern-modal-input:focus {
      border-color: #38b6ff;
      box-shadow: 0 0 0 3px rgba(56, 182, 255, 0.25);
      background: #111827;
    }
    .modern-modal-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 0.65rem;
      margin-top: 0.25rem;
    }
    .modern-modal-btn {
      min-width: 84px;
      padding: 0.55rem 1.15rem;
      font-size: 0.88rem;
      font-weight: 600;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.16s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      font-family: inherit;
    }
    .modern-modal-btn.cancel {
      border: 1px solid #cbd5e1;
      background: transparent;
      color: #475569;
    }
    .modern-modal-btn.cancel:hover {
      background: #f1f5f9;
      color: #0f172a;
    }
    [data-theme="dark"] .modern-modal-btn.cancel,
    html.dark .modern-modal-btn.cancel {
      border-color: #374151;
      color: #94a3b8;
    }
    [data-theme="dark"] .modern-modal-btn.cancel:hover,
    html.dark .modern-modal-btn.cancel:hover {
      background: #1f2937;
      color: #f8fafc;
    }
    .modern-modal-btn.confirm-primary {
      border: none;
      background: #0284c7;
      color: #ffffff;
      box-shadow: 0 2px 8px rgba(2, 132, 199, 0.35);
    }
    .modern-modal-btn.confirm-primary:hover {
      background: #0369a1;
      box-shadow: 0 4px 12px rgba(2, 132, 199, 0.45);
    }
    .modern-modal-btn.confirm-danger {
      border: none;
      background: #ef4444;
      color: #ffffff;
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.35);
    }
    .modern-modal-btn.confirm-danger:hover {
      background: #dc2626;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.45);
    }
  `;
  document.head.appendChild(styleEl);
}

/**
 * Modern Confirmation Modal
 * @param {string|Object} messageOrOptions
 * @param {string} [optionalTitle]
 * @returns {Promise<boolean>}
 */
export function modernConfirm(messageOrOptions, optionalTitle) {
  ensureStyles();

  let message = "";
  let title = optionalTitle || "";
  let confirmText = "Confirm";
  let cancelText = "Cancel";
  let isDanger = false;

  if (typeof messageOrOptions === "string") {
    message = messageOrOptions;
    const lower = message.toLowerCase();
    isDanger = /delete|cancel|remove|decline|discard|sos|emergency|reject|block/.test(lower);
    if (!title) {
      title = isDanger ? "Confirm Action" : "Confirmation";
    }
  } else if (messageOrOptions && typeof messageOrOptions === "object") {
    message = messageOrOptions.message || "";
    title = messageOrOptions.title || "Confirmation";
    confirmText = messageOrOptions.confirmText || "Confirm";
    cancelText = messageOrOptions.cancelText || "Cancel";
    isDanger = Boolean(messageOrOptions.isDanger);
  }

  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "modern-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    backdrop.innerHTML = `
      <div class="modern-modal-card" tabIndex="-1">
        <div class="modern-modal-header">
          <h3 class="modern-modal-title">${escapeHtml(title)}</h3>
        </div>
        <div class="modern-modal-body">${escapeHtml(message)}</div>
        <div class="modern-modal-actions">
          <button type="button" class="modern-modal-btn cancel" id="modern-modal-cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="modern-modal-btn ${isDanger ? 'confirm-danger' : 'confirm-primary'}" id="modern-modal-confirm">${escapeHtml(confirmText)}</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const cleanup = (result) => {
      window.removeEventListener("keydown", handleKeydown);
      if (backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
      resolve(result);
    };

    const handleKeydown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cleanup(false);
      } else if (e.key === "Enter") {
        e.preventDefault();
        cleanup(true);
      }
    };

    window.addEventListener("keydown", handleKeydown);

    const confirmBtn = backdrop.querySelector("#modern-modal-confirm");
    const cancelBtn = backdrop.querySelector("#modern-modal-cancel");

    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => cleanup(true));
      confirmBtn.focus();
    }
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => cleanup(false));
    }

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        cleanup(false);
      }
    });
  });
}

/**
 * Modern Prompt Modal
 * @param {string|Object} messageOrOptions
 * @param {string} [defaultValue]
 * @param {string} [optionalTitle]
 * @returns {Promise<string|null>}
 */
export function modernPrompt(messageOrOptions, defaultValue = "", optionalTitle = "") {
  ensureStyles();

  let message = "";
  let title = optionalTitle || "";
  let placeholder = "";
  let val = defaultValue || "";
  let confirmText = "Submit";
  let cancelText = "Cancel";

  if (typeof messageOrOptions === "string") {
    message = messageOrOptions;
    if (!title) title = "Please Provide Details";
    placeholder = "Type your response...";
  } else if (messageOrOptions && typeof messageOrOptions === "object") {
    message = messageOrOptions.message || "";
    title = messageOrOptions.title || "Please Provide Details";
    val = messageOrOptions.defaultValue || defaultValue || "";
    placeholder = messageOrOptions.placeholder || "Type your response...";
    confirmText = messageOrOptions.confirmText || "Submit";
    cancelText = messageOrOptions.cancelText || "Cancel";
  }

  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "modern-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    backdrop.innerHTML = `
      <div class="modern-modal-card" tabIndex="-1">
        <div class="modern-modal-header">
          <div class="modern-modal-icon info">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          </div>
          <h3 class="modern-modal-title">${escapeHtml(title)}</h3>
        </div>
        <div class="modern-modal-body" style="margin-bottom: 0.5rem;">${escapeHtml(message)}</div>
        <input type="text" class="modern-modal-input" id="modern-prompt-input" value="${escapeHtml(val)}" placeholder="${escapeHtml(placeholder)}" autocomplete="off" />
        <div class="modern-modal-actions">
          <button type="button" class="modern-modal-btn cancel" id="modern-prompt-cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="modern-modal-btn confirm-primary" id="modern-prompt-confirm">${escapeHtml(confirmText)}</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const input = backdrop.querySelector("#modern-prompt-input");
    const confirmBtn = backdrop.querySelector("#modern-prompt-confirm");
    const cancelBtn = backdrop.querySelector("#modern-prompt-cancel");

    const cleanup = (result) => {
      window.removeEventListener("keydown", handleKeydown);
      if (backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
      resolve(result);
    };

    const handleKeydown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cleanup(null);
      } else if (e.key === "Enter") {
        e.preventDefault();
        cleanup(input ? input.value : "");
      }
    };

    window.addEventListener("keydown", handleKeydown);

    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => {
        cleanup(input ? input.value : "");
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => cleanup(null));
    }

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) cleanup(null);
    });

    if (input) {
      setTimeout(() => {
        input.focus();
        if (input.value) input.select();
      }, 50);
    }
  });
}

/**
 * Modern Alert Modal
 * @param {string|Object} messageOrOptions
 * @param {string} [optionalTitle]
 * @returns {Promise<void>}
 */
export function modernAlert(messageOrOptions, optionalTitle = "") {
  ensureStyles();

  let message = "";
  let title = optionalTitle || "Notice";
  let okText = "OK";

  if (typeof messageOrOptions === "string") {
    message = messageOrOptions;
  } else if (messageOrOptions && typeof messageOrOptions === "object") {
    message = messageOrOptions.message || "";
    title = messageOrOptions.title || "Notice";
    okText = messageOrOptions.okText || "OK";
  }

  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "modern-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    backdrop.innerHTML = `
      <div class="modern-modal-card" tabIndex="-1">
        <div class="modern-modal-header">
          <div class="modern-modal-icon info">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          </div>
          <h3 class="modern-modal-title">${escapeHtml(title)}</h3>
        </div>
        <div class="modern-modal-body">${escapeHtml(message)}</div>
        <div class="modern-modal-actions">
          <button type="button" class="modern-modal-btn confirm-primary" id="modern-alert-ok">${escapeHtml(okText)}</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const cleanup = () => {
      window.removeEventListener("keydown", handleKeydown);
      if (backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
      resolve();
    };

    const handleKeydown = (e) => {
      if (e.key === "Escape" || e.key === "Enter") {
        e.preventDefault();
        cleanup();
      }
    };

    window.addEventListener("keydown", handleKeydown);

    const okBtn = backdrop.querySelector("#modern-alert-ok");
    if (okBtn) {
      okBtn.addEventListener("click", cleanup);
      okBtn.focus();
    }

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) cleanup();
    });
  });
}

function escapeHtml(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Prompts confirmation only if starting a ride before its scheduled calendar date.
 * On the scheduled date (or later), resolves true immediately without a dialog.
 * @param {string|Date|null|undefined} departureTime
 * @returns {Promise<boolean>}
 */
export async function confirmStartTripIfEarly(departureTime) {
  if (!departureTime) return true;
  const depDate = new Date(departureTime);
  if (Number.isNaN(depDate.getTime())) return true;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const depDayStart = new Date(depDate.getFullYear(), depDate.getMonth(), depDate.getDate());
  if (todayStart < depDayStart) {
    return modernConfirm("Are you sure you want to start the ride now?", "Start Trip");
  }
  return true;
}
