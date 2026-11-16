css_to_add = """
/* ==========================================================================
   ENTERPRISE ADMIN HEADER & TOPBAR CONTROLS
   ========================================================================== */

.admin-layout {
  background-color: var(--bg-page);
}

.admin-main {
  background-color: var(--bg-page);
}

.admin-topbar {
  background-color: var(--bg-card);
  border-bottom: 1px solid var(--border-subtle);
  color: var(--text-main);
  transition: background-color var(--transition-normal), border-color var(--transition-normal);
}

.admin-topbar-icon-btn:hover {
  background-color: var(--bg-subtle) !important;
  color: var(--text-main) !important;
  border-color: var(--border-hover) !important;
}

.admin-dropdown-menu {
  animation: adminDropdownFadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes adminDropdownFadeIn {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.admin-dropdown-item:hover {
  background-color: var(--bg-subtle) !important;
}

.admin-dropdown-item.danger:hover {
  background-color: rgba(239, 68, 68, 0.1) !important;
}

.admin-search-item:hover {
  background-color: var(--bg-subtle) !important;
}

.admin-notif-row {
  transition: background-color var(--transition-fast);
}

.admin-notif-row:hover {
  background-color: var(--bg-subtle) !important;
}

/* Dark Theme Overrides for Admin Dashboard */
[data-theme="dark"] .admin-layout,
[data-theme="dark"] .admin-main {
  background-color: var(--bg-page);
}

[data-theme="dark"] .admin-topbar {
  background-color: var(--bg-card);
  border-bottom-color: var(--border-subtle);
}

[data-theme="dark"] .admin-stat-card,
[data-theme="dark"] .admin-chart-card,
[data-theme="dark"] .admin-table-container {
  background-color: var(--bg-card) !important;
  border-color: var(--border-subtle) !important;
}

[data-theme="dark"] .admin-table th {
  background-color: var(--bg-subtle) !important;
  color: var(--text-main) !important;
  border-bottom-color: var(--border-subtle) !important;
}

[data-theme="dark"] .admin-table td {
  border-bottom-color: var(--border-subtle) !important;
  color: var(--text-muted) !important;
}

[data-theme="dark"] .admin-table tr:hover td {
  background-color: rgba(255, 255, 255, 0.03) !important;
}

@media (max-width: 900px) {
  .admin-topbar {
    padding: 0 1rem;
    height: 62px;
  }
  .search-label-desktop,
  .admin-status-indicator,
  .admin-profile-info-desktop {
    display: none !important;
  }
  .admin-topbar-breadcrumb {
    display: none !important;
  }
  .admin-topbar-title {
    font-size: 1.05rem !important;
  }
  .admin-content-area {
    padding: 1.25rem 1rem !important;
  }
}
"""

with open('frontend/src/styles/components.css', 'a', encoding='utf-8') as f:
    f.write(css_to_add)

print('Appended admin control styles to components.css')
