import { getUser, clearAuth, fetchWithAuth } from "../utils/auth.js";

/**
 * Admin Layout Shell Component (Phase 3 Enterprise)
 * Provides collapsible multi-group navigation for all 22 Varsity Chaka management areas.
 */
export function renderAdminLayout(activeTab, contentHtml, pageTitle = "Dashboard") {
  const user = getUser();
  const adminName = user ? user.username || user.full_name : "Admin";

  const navSections = [
    {
      sectionTitle: "Core Mobility",
      groups: [
        {
          id: "dashboard",
          label: "Dashboard",
          href: "#/admin/dashboard",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`,
          items: [],
        },
        {
          id: "users",
          label: "User Management",
          href: "#/admin/users",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
          items: [
            { id: "users-all", label: "All Users", href: "#/admin/users" },
            { id: "users-students", label: "Students & Passengers", href: "#/admin/users/students" },
            { id: "users-riders", label: "Riders", href: "#/admin/users/riders" },
            { id: "users-administrators", label: "Administrators", href: "#/admin/users/administrators" },
            { id: "users-suspended", label: "Suspended Users", href: "#/admin/users/suspended" },
            { id: "users-activity", label: "User Activity", href: "#/admin/users/activity" },
          ],
        },
        {
          id: "universities",
          label: "University Management",
          href: "#/admin/universities",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
          items: [
            { id: "unis-all", label: "All Universities", href: "#/admin/universities" },
            { id: "unis-new", label: "Add University", href: "#/admin/universities/new" },
            { id: "unis-domains", label: "Authorized Domains", href: "#/admin/universities/domains" },
            { id: "unis-campuses", label: "Campus Locations", href: "#/admin/universities/campuses" },
            { id: "unis-status", label: "University Status", href: "#/admin/universities/status" },
          ],
        },
        {
          id: "verification",
          label: "Verification Center",
          href: "#/admin/verification",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
          items: [
            { id: "verif-overview", label: "Verification Overview", href: "#/admin/verification" },
            { id: "verif-pending", label: "Pending Verification", href: "#/admin/verification/pending" },
            { id: "verif-students", label: "Student Verification", href: "#/admin/verification/students" },
            { id: "verif-riders", label: "Rider Verification", href: "#/admin/verification/riders" },
            { id: "verif-history", label: "Verification History", href: "#/admin/verification/history" },
            { id: "verif-rejected", label: "Rejected Verification", href: "#/admin/verification/rejected" },
          ],
        },
        {
          id: "riders",
          label: "Rider Management",
          href: "#/admin/riders",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="4"></circle><circle cx="18" cy="17" r="4"></circle><path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path></svg>`,
          items: [
            { id: "riders-all", label: "All Riders", href: "#/admin/riders" },
            { id: "riders-active", label: "Active Riders", href: "#/admin/riders/active" },
            { id: "riders-pending", label: "Pending Riders", href: "#/admin/riders/pending" },
            { id: "riders-suspended", label: "Suspended Riders", href: "#/admin/riders/suspended" },
            { id: "riders-performance", label: "Rider Performance", href: "#/admin/riders/performance" },
          ],
        },
        {
          id: "passengers",
          label: "Passenger Management",
          href: "#/admin/passengers",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
          items: [
            { id: "passengers-all", label: "All Passengers", href: "#/admin/passengers" },
            { id: "passengers-active", label: "Active Passengers", href: "#/admin/passengers/active" },
            { id: "passengers-new", label: "New Passengers", href: "#/admin/passengers/new" },
            { id: "passengers-suspended", label: "Suspended Passengers", href: "#/admin/passengers/suspended" },
            { id: "passengers-activity", label: "Passenger Activity", href: "#/admin/passengers/activity" },
          ],
        },
        {
          id: "rides",
          label: "Ride Management",
          href: "#/admin/rides",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>`,
          items: [
            { id: "rides-all", label: "All Rides", href: "#/admin/rides" },
            { id: "rides-active", label: "Active Rides", href: "#/admin/rides/active" },
            { id: "rides-scheduled", label: "Scheduled Rides", href: "#/admin/rides/scheduled" },
            { id: "rides-completed", label: "Completed Rides", href: "#/admin/rides/completed" },
            { id: "rides-cancelled", label: "Cancelled Rides", href: "#/admin/rides/cancelled" },
            { id: "rides-history", label: "Ride History", href: "#/admin/rides/history" },
          ],
        },
        {
          id: "matching",
          label: "Ride Matching",
          href: "#/admin/matching",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><path d="M13 6h3a2 2 0 0 1 2 2v7"></path><line x1="6" y1="9" x2="6" y2="21"></line></svg>`,
          items: [
            { id: "matching-overview", label: "Matching Overview", href: "#/admin/matching" },
            { id: "matching-active", label: "Active Matches", href: "#/admin/matching/active" },
            { id: "matching-pending", label: "Pending Matches", href: "#/admin/matching/pending" },
            { id: "matching-history", label: "Match History", href: "#/admin/matching/history" },
            { id: "matching-rules", label: "Matching Rules", href: "#/admin/matching/rules" },
          ],
        },
      ],
    },
    {
      sectionTitle: "Trust & Safety",
      groups: [
        {
          id: "safety",
          label: "Safety Center",
          href: "#/admin/safety",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
          items: [
            { id: "safety-overview", label: "Safety Overview", href: "#/admin/safety" },
            { id: "safety-reports", label: "Safety Reports", href: "#/admin/safety/reports" },
            { id: "safety-users", label: "Reported Users", href: "#/admin/safety/reported-users" },
            { id: "safety-incidents", label: "Incident Management", href: "#/admin/safety/incidents" },
            { id: "safety-contacts", label: "Emergency Contacts", href: "#/admin/safety/emergency-contacts" },
            { id: "safety-history", label: "Safety History", href: "#/admin/safety/history" },
          ],
        },
        {
          id: "support",
          label: "Support Center",
          href: "#/admin/support",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`,
          items: [
            { id: "support-overview", label: "Support Overview", href: "#/admin/support" },
            { id: "support-tickets", label: "Support Tickets", href: "#/admin/support/tickets" },
            { id: "support-open", label: "Open Tickets", href: "#/admin/support/open" },
            { id: "support-resolved", label: "Resolved Tickets", href: "#/admin/support/resolved" },
            { id: "support-faqs", label: "FAQ Management", href: "#/admin/support/faqs" },
            { id: "support-requests", label: "Contact Requests", href: "#/admin/support/contact-requests" },
          ],
        },
        {
          id: "notifications",
          label: "Notifications",
          href: "#/admin/notifications",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
          items: [
            { id: "notif-overview", label: "Notification Overview", href: "#/admin/notifications" },
            { id: "notif-all", label: "All Notifications", href: "#/admin/notifications/all" },
            { id: "notif-send", label: "Send Notification", href: "#/admin/notifications/send" },
            { id: "notif-templates", label: "Templates", href: "#/admin/notifications/templates" },
            { id: "notif-history", label: "Notification History", href: "#/admin/notifications/history" },
          ],
        },
        {
          id: "announcements",
          label: "Announcements",
          href: "#/admin/announcements",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"></path><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`,
          items: [
            { id: "ann-all", label: "All Announcements", href: "#/admin/announcements" },
            { id: "ann-new", label: "Create Announcement", href: "#/admin/announcements/new" },
            { id: "ann-active", label: "Active Announcements", href: "#/admin/announcements/active" },
            { id: "ann-archived", label: "Archived Announcements", href: "#/admin/announcements/archived" },
          ],
        },
        {
          id: "communication",
          label: "University Communication",
          href: "#/admin/communication",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`,
          items: [
            { id: "comm-overview", label: "Communication Overview", href: "#/admin/communication" },
            { id: "comm-notices", label: "University Notices", href: "#/admin/communication/notices" },
            { id: "comm-campus", label: "Campus Announcements", href: "#/admin/communication/announcements" },
            { id: "comm-history", label: "Communication History", href: "#/admin/communication/history" },
          ],
        },
      ],
    },
    {
      sectionTitle: "Commerce & Growth",
      groups: [
        {
          id: "payments",
          label: "Payments & Cost Sharing",
          href: "#/admin/payments",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
          items: [
            { id: "pay-overview", label: "Financial Overview", href: "#/admin/payments" },
            { id: "pay-cost-sharing", label: "Cost Sharing Records", href: "#/admin/payments/cost-sharing" },
            { id: "pay-history", label: "Payment History", href: "#/admin/payments/history" },
            { id: "pay-pending", label: "Pending Payments", href: "#/admin/payments/pending" },
            { id: "pay-refunds", label: "Refund Management", href: "#/admin/payments/refunds" },
            { id: "pay-settings", label: "Financial Settings", href: "#/admin/payments/settings" },
          ],
        },
        {
          id: "promotions",
          label: "Promotions & Coupons",
          href: "#/admin/promotions",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`,
          items: [
            { id: "promo-overview", label: "Promotion Overview", href: "#/admin/promotions" },
            { id: "promo-active", label: "Active Promotions", href: "#/admin/promotions/active" },
            { id: "promo-coupons", label: "Coupons", href: "#/admin/promotions/coupons" },
            { id: "promo-history", label: "Campaign History", href: "#/admin/promotions/history" },
          ],
        },
        {
          id: "analytics",
          label: "Reports & Analytics",
          href: "#/admin/analytics",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,
          items: [
            { id: "ana-overview", label: "Analytics Overview", href: "#/admin/analytics" },
            { id: "ana-users", label: "User Reports", href: "#/admin/analytics/users" },
            { id: "ana-rides", label: "Ride Reports", href: "#/admin/analytics/rides" },
            { id: "ana-unis", label: "University Reports", href: "#/admin/analytics/universities" },
            { id: "ana-verif", label: "Verification Reports", href: "#/admin/analytics/verification" },
            { id: "ana-safety", label: "Safety Reports", href: "#/admin/analytics/safety" },
          ],
        },
      ],
    },
    {
      sectionTitle: "System & Governance",
      groups: [
        {
          id: "audit-logs",
          label: "Audit & Activity Logs",
          href: "#/admin/audit-logs",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
          items: [
            { id: "audit-system", label: "System Activity", href: "#/admin/audit-logs" },
            { id: "audit-admins", label: "Admin Activity", href: "#/admin/audit-logs/admins" },
            { id: "audit-users", label: "User Activity", href: "#/admin/audit-logs/users" },
            { id: "audit-security", label: "Security Events", href: "#/admin/audit-logs/security" },
            { id: "audit-events", label: "System Events", href: "#/admin/audit-logs/system" },
          ],
        },
        {
          id: "content",
          label: "Content Management",
          href: "#/admin/content",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
          items: [
            { id: "content-overview", label: "Content Overview", href: "#/admin/content" },
            { id: "content-home", label: "Homepage Content", href: "#/admin/content/home" },
            { id: "content-faq", label: "FAQ Content", href: "#/admin/content/faq" },
            { id: "content-safety", label: "Safety Content", href: "#/admin/content/safety" },
            { id: "content-about", label: "About Content", href: "#/admin/content/about" },
          ],
        },
        {
          id: "settings",
          label: "System Settings",
          href: "#/admin/settings",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
          items: [
            { id: "settings-general", label: "General Settings", href: "#/admin/settings" },
            { id: "settings-platform", label: "Platform Settings", href: "#/admin/settings/platform" },
            { id: "settings-auth", label: "Authentication Settings", href: "#/admin/settings/auth" },
            { id: "settings-uni", label: "University Settings", href: "#/admin/settings/university" },
            { id: "settings-ride", label: "Ride Settings", href: "#/admin/settings/ride" },
            { id: "settings-security", label: "Security Settings", href: "#/admin/settings/security" },
          ],
        },
        {
          id: "admins",
          label: "Administration & Access",
          href: "#/admin/admins",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`,
          items: [
            { id: "admins-overview", label: "Administrator Management", href: "#/admin/admins" },
            { id: "admins-all", label: "All Administrators", href: "#/admin/admins/all" },
            { id: "admins-roles", label: "Roles & Permissions", href: "#/admin/admins/roles" },
            { id: "admins-activity", label: "Admin Activity", href: "#/admin/admins/activity" },
            { id: "admins-access", label: "Access History", href: "#/admin/admins/access" },
          ],
        },
        {
          id: "health",
          label: "System Health",
          href: "#/admin/health",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>`,
          items: [
            { id: "health-overview", label: "System Overview", href: "#/admin/health" },
            { id: "health-api", label: "API Health", href: "#/admin/health/api" },
            { id: "health-db", label: "Database Status", href: "#/admin/health/db" },
            { id: "health-integrations", label: "Integration Status", href: "#/admin/health/integrations" },
            { id: "health-errors", label: "Error Monitoring", href: "#/admin/health/errors" },
          ],
        },
        {
          id: "configuration",
          label: "Platform Configuration",
          href: "#/admin/configuration",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
          items: [
            { id: "cfg-overview", label: "Platform Configuration", href: "#/admin/configuration" },
            { id: "cfg-features", label: "Feature Controls", href: "#/admin/configuration/features" },
            { id: "cfg-launch", label: "Launch Configuration", href: "#/admin/configuration/launch" },
            { id: "cfg-env", label: "Environment Overview", href: "#/admin/configuration/env" },
            { id: "cfg-maintenance", label: "Maintenance Mode", href: "#/admin/configuration/maintenance" },
          ],
        },
      ],
    },
  ];

  // Helper to determine if a group contains the active subpage
  const isGroupActive = (group) => {
    if (activeTab === group.id) return true;
    return group.items.some((item) => item.id === activeTab);
  };

  return `
    <div class="admin-layout">
      <!-- Admin Sidebar -->
      <aside class="admin-sidebar" id="admin-sidebar">
        <div class="admin-sidebar-header">
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="brand-icon" style="width: 34px; height: 34px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="6" cy="17" r="4"></circle>
                <circle cx="18" cy="17" r="4"></circle>
                <path d="m14 17-5.5-8.5a1 1 0 0 1 .83-1.5h4.34a1 1 0 0 1 .83.45L17 11"></path>
              </svg>
            </div>
            <div>
              <div style="font-family: var(--font-heading); font-weight: 800; font-size: 1.12rem; color: #fff;">
                Varsity<span style="color: #2dd4bf;">Chaka</span>
              </div>
              <span class="badge" style="background-color: rgba(13, 148, 136, 0.25); color: #2dd4bf; font-size: 0.7rem; padding: 0.12rem 0.45rem;">
                Enterprise Admin
              </span>
            </div>
          </div>
        </div>

        <!-- Sidebar Navigation Groups -->
        <div style="padding: 0.75rem 0.75rem 2.5rem 0.75rem; flex: 1;">
          ${navSections
            .map(
              (section) => `
            <div class="admin-sidebar-section-title">${section.sectionTitle}</div>
            <div style="display: flex; flex-direction: column; gap: 0.2rem; margin-bottom: 0.75rem;">
              ${section.groups
                .map((group) => {
                  const hasSub = group.items && group.items.length > 0;
                  const active = isGroupActive(group);
                  const expandedClass = active ? "expanded active" : "";

                  if (!hasSub) {
                    // Single-item link (e.g. Dashboard)
                    return `
                      <div class="admin-nav-item ${activeTab === group.id ? "active" : ""}">
                        <a href="${group.href}">
                          <span>${group.icon}</span>
                          <span>${group.label}</span>
                        </a>
                      </div>
                    `;
                  }

                  // Collapsible Navigation Group
                  return `
                    <div class="admin-nav-group ${expandedClass}" data-group="${group.id}">
                      <button class="admin-nav-group-header" data-toggle="${group.id}">
                        <span class="group-title">
                          <span>${group.icon}</span>
                          <span>${group.label}</span>
                        </span>
                        <span class="chevron">▶</span>
                      </button>
                      <ul class="admin-nav-group-items">
                        ${group.items
                          .map((sub) => {
                            const isSubActive = activeTab === sub.id;
                            return `
                              <li class="admin-nav-item sub-item ${isSubActive ? "active" : ""}">
                                <a href="${sub.href}">
                                  <span>${sub.label}</span>
                                </a>
                              </li>
                            `;
                          })
                          .join("")}
                      </ul>
                    </div>
                  `;
                })
                .join("")}
            </div>
          `
            )
            .join("")}
        </div>

        <!-- Sidebar Footer -->
        <div class="admin-sidebar-footer">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem;">
            <div style="font-size: 0.84rem; color: #e2e8f0; font-weight: 700;">
              User: <span style="color: #2dd4bf;">${adminName}</span>
            </div>
            <span class="badge badge-accent" style="font-size: 0.68rem; padding: 0.12rem 0.4rem;">Admin</span>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <a href="#/" class="btn btn-outline btn-sm" style="flex: 1; font-size: 0.72rem; color: #94a3b8; border-color: rgba(255,255,255,0.15); padding: 0.35rem 0.4rem; text-align: center;">
              Public Site
            </a>
            <button id="admin-sidebar-logout-btn" class="btn btn-secondary btn-sm" style="flex: 1; font-size: 0.72rem; padding: 0.35rem 0.4rem;">
              Log Out
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Dashboard Container -->
      <div class="admin-main">
        <!-- Topbar -->
        <header class="admin-topbar">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <button id="admin-sidebar-toggle" class="mobile-toggle" aria-label="Toggle admin navigation" style="display: inline-block;">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <h2 style="font-size: 1.35rem; margin: 0;">${pageTitle}</h2>
          </div>

          <div style="display: flex; align-items: center; gap: 1rem;">
            <span class="badge badge-live" style="font-size: 0.78rem;">
              <span class="pulse-dot"></span>
              <span>Phase 3 Live</span>
            </span>
            <div style="font-size: 0.88rem; font-weight: 600; color: var(--text-main);">
              ${user ? user.full_name : "Administrator"}
            </div>
          </div>
        </header>

        <!-- Dynamic Content Body -->
        <main class="admin-content-area">
          ${contentHtml}
        </main>
      </div>
    </div>
  `;
}

export function initAdminLayoutEvents() {
  const toggleBtn = document.getElementById("admin-sidebar-toggle");
  const sidebar = document.getElementById("admin-sidebar");
  const logoutBtn = document.getElementById("admin-sidebar-logout-btn");

  // Mobile sidebar drawer toggle
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", () => {
      sidebar.classList.toggle("active");
    });
  }

  // Collapsible Accordion Navigation Groups
  document.querySelectorAll("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const parentGroup = btn.closest(".admin-nav-group");
      if (parentGroup) {
        parentGroup.classList.toggle("expanded");
      }
    });
  });

  // Logout action
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
      } catch (e) {
        // Proceed with client clear
      }
      clearAuth();
      window.location.hash = "#/login";
    });
  }
}
