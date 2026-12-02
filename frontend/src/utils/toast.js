/**
 * Global In-App Toast Notification Utility for Varsity Chaka
 * Renders sleek, modern toast banners above the website UI.
 */
export function showToast(message, type = "success", duration = 3500) {
  let container = document.getElementById("varsity-toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "varsity-toast-container";
    container.className = "varsity-toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `varsity-toast ${type}`;

  const iconSvg =
    type === "success"
      ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`
      : type === "error"
      ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`
      : type === "warning"
      ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#38b6ff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;

  toast.innerHTML = `
    <div style="display: flex; align-items: center; gap: 0.85rem; flex: 1;">
      <div style="flex-shrink: 0; display: flex; align-items: center;">${iconSvg}</div>
      <span style="font-weight: 600; font-size: 0.92rem; color: var(--text-main, #0f172a); line-height: 1.4;">${message}</span>
    </div>
    <button type="button" aria-label="Close" style="background: none; border: none; cursor: pointer; color: var(--text-muted, #94a3b8); padding: 0.2rem; font-size: 1.25rem; line-height: 1; display: flex; align-items: center; transition: color 0.15s ease;">&times;</button>
  `;

  const closeBtn = toast.querySelector("button");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      removeToast(toast);
    });
  }

  container.appendChild(toast);

  // Trigger enter animation
  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  const timer = setTimeout(() => {
    removeToast(toast);
  }, duration);

  function removeToast(el) {
    clearTimeout(timer);
    el.classList.remove("show");
    el.classList.add("hide");
    setTimeout(() => {
      if (el.parentElement) el.remove();
    }, 280);
  }
}
