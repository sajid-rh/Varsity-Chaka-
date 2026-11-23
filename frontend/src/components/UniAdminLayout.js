import { getUser, clearAuth, fetchWithAuth } from "../utils/auth.js";
import { getTheme, toggleTheme } from "../utils/theme.js";
import { showAdminToast } from "../utils/adminToast.js";
import { t, getLang, setLang } from "../utils/i18n.js";
import { getBrandLogoUrl, getBrandName, getBrandMarkUrl } from "../utils/branding.js";

/**
 * University Admin Layout Shell Component
 * 100% Identical Visual Style and Shared Design System with Super Admin.
 * Displays University Tenant Branding, Scoped Navigation, and Responsive Architecture.
 */
export function renderUniAdminLayout(activeTab, contentHtml, pageTitle = "University Command Center") {
  const user = getUser() || {};
  const currentLang = getLang();
  const adminName = user.full_name || user.username || "University Administrator";
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";
  const uniSlug = user.university_slug || (user.university && user.university.slug) || "DIU";
  const adminInitials = (adminName || "Admin").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const currentTheme = (typeof getTheme === "function") ? getTheme() : "light";

  const navSections = [
    {
      sectionTitle: "Campus Mobility Operations",
      groups: [
        {
          id: "uni-dashboard",
          label: "Dashboard",
          href: "#/uni-admin/dashboard",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`,
          items: [
            { id: "dash-overview", label: "University Overview", href: "#/uni-admin/dashboard" },
            { id: "dash-analytics", label: "University Analytics", href: "#/uni-admin/analytics" },
            { id: "dash-ops", label: "Operational Summary", href: "#/uni-admin/operations" },
          ],
        },
        {
          id: "uni-users",
          label: "User Management",
          href: "#/uni-admin/users",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
          items: [
            { id: "users-all", label: "All Users", href: "#/uni-admin/users" },
            { id: "users-add", label: "Add University User", href: "#/uni-admin/users/add" },
            { id: "users-students", label: "Students & Passengers", href: "#/uni-admin/users/students" },
            { id: "users-details", label: "User Details", href: "#/uni-admin/users/details" },
            { id: "users-suspended", label: "Suspended Users", href: "#/uni-admin/users/suspended" },
            { id: "users-activity", label: "User Activity", href: "#/uni-admin/users/activity" },
            { id: "users-verif", label: "User Verification Status", href: "#/uni-admin/users/verification" },
          ],
        },
        {
          id: "uni-students",
          label: "Student Management",
          href: "#/uni-admin/students",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>`,
          items: [
            { id: "students-all", label: "All Students", href: "#/uni-admin/students" },
            { id: "students-registered", label: "Registered Students", href: "#/uni-admin/students/registered" },
            { id: "students-verified", label: "Verified Students", href: "#/uni-admin/students/verified" },
            { id: "students-pending", label: "Pending Students", href: "#/uni-admin/students/pending" },
            { id: "students-id", label: "Student ID Verification", href: "#/uni-admin/students/id-verification" },
            { id: "students-details", label: "Student Profile Details", href: "#/uni-admin/students/details" },
            { id: "students-activity", label: "Student Activity", href: "#/uni-admin/students/activity" },
            { id: "students-complaints", label: "Student Complaints", href: "#/uni-admin/students/complaints" },
          ],
        },
        {
          id: "uni-riders",
          label: "Rider Management",
          href: "#/uni-admin/riders",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"></circle><circle cx="18.5" cy="17.5" r="3.5"></circle><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h4"></path></svg>`,
          items: [
            { id: "riders-all", label: "All Riders", href: "#/uni-admin/riders" },
            { id: "riders-add", label: "Add Rider", href: "#/uni-admin/riders/add" },
            { id: "riders-apps", label: "Rider Applications", href: "#/uni-admin/riders/applications" },
            { id: "riders-verified", label: "Verified Riders", href: "#/uni-admin/riders/verified" },
            { id: "riders-pending", label: "Pending Rider Verification", href: "#/uni-admin/riders/pending" },
            { id: "riders-details", label: "Rider Profile Details", href: "#/uni-admin/riders/details" },
            { id: "riders-license", label: "Rider License Verification", href: "#/uni-admin/riders/license" },
            { id: "riders-motos", label: "Motorcycle Management", href: "#/uni-admin/riders/motorcycles" },
            { id: "riders-suspended", label: "Suspended Riders", href: "#/uni-admin/riders/suspended" },
            { id: "riders-activity", label: "Rider Activity", href: "#/uni-admin/riders/activity" },
          ],
        },
        {
          id: "uni-passengers",
          label: "Passenger Management",
          href: "#/uni-admin/passengers",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="19" y1="8" x2="19" y2="14"></line><line x1="22" y1="11" x2="16" y2="11"></line></svg>`,
          items: [
            { id: "pass-all", label: "All Passengers", href: "#/uni-admin/passengers" },
            { id: "pass-directory", label: "Passenger Directory", href: "#/uni-admin/passengers/directory" },
            { id: "pass-details", label: "Passenger Profile Details", href: "#/uni-admin/passengers/details" },
            { id: "pass-history", label: "Passenger Ride History", href: "#/uni-admin/passengers/rides" },
            { id: "pass-activity", label: "Passenger Activity", href: "#/uni-admin/passengers/activity" },
            { id: "pass-complaints", label: "Passenger Complaints", href: "#/uni-admin/passengers/complaints" },
          ],
        },
        {
          id: "uni-rides",
          label: "Ride Management",
          href: "#/uni-admin/rides",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
          items: [
            { id: "rides-all", label: "All Rides", href: "#/uni-admin/rides" },
            { id: "rides-live", label: "Live Rides", href: "#/uni-admin/rides/live" },
            { id: "rides-upcoming", label: "Upcoming Rides", href: "#/uni-admin/rides/upcoming" },
            { id: "rides-completed", label: "Completed Rides", href: "#/uni-admin/rides/completed" },
            { id: "rides-cancelled", label: "Cancelled Rides", href: "#/uni-admin/rides/cancelled" },
            { id: "rides-details", label: "Ride Details", href: "#/uni-admin/rides/details" },
            { id: "rides-monitoring", label: "Ride Monitoring", href: "#/uni-admin/rides/monitoring" },
            { id: "rides-complaints", label: "Ride Complaints", href: "#/uni-admin/rides/complaints" },
          ],
        },
        {
          id: "uni-matching",
          label: "Ride Matching",
          href: "#/uni-admin/matching",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>`,
          items: [
            { id: "matching-overview", label: "Matching Overview", href: "#/uni-admin/matching" },
            { id: "matching-active", label: "Active Matches", href: "#/uni-admin/matching/active" },
            { id: "matching-history", label: "Matching History", href: "#/uni-admin/matching/history" },
            { id: "matching-perf", label: "Matching Performance", href: "#/uni-admin/matching/performance" },
            { id: "matching-cfg", label: "Matching Configuration", href: "#/uni-admin/matching/config" },
          ],
        },
      ],
    },
    {
      sectionTitle: "Campus Trust & Infrastructure",
      groups: [
        {
          id: "uni-campus",
          label: "Campus & University",
          href: "#/uni-admin/campus",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M3 7v14M21 7v14M6 11h2M6 15h2M10 11h2M10 15h2M14 11h2M14 15h2M18 11h2M18 15h2M12 3l9 4H3l9-4z"></path></svg>`,
          items: [
            { id: "campus-profile", label: "University Profile", href: "#/uni-admin/campus/profile" },
            { id: "campus-locations", label: "Campus Locations", href: "#/uni-admin/campus/locations" },
            { id: "campus-add", label: "Add Campus", href: "#/uni-admin/campus/add" },
            { id: "campus-details", label: "Campus Details", href: "#/uni-admin/campus/details" },
            { id: "campus-corridors", label: "Campus Corridors", href: "#/uni-admin/campus/corridors" },
            { id: "campus-routes", label: "Commuter Routes", href: "#/uni-admin/campus/routes" },
            { id: "campus-pickups", label: "Pickup Locations", href: "#/uni-admin/campus/pickups" },
            { id: "campus-dropoffs", label: "Drop-off Locations", href: "#/uni-admin/campus/dropoffs" },
            { id: "campus-status", label: "Campus Operational Status", href: "#/uni-admin/campus/status" },
          ],
        },
        {
          id: "uni-verif",
          label: "Verification Center",
          href: "#/uni-admin/verification",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 11 14 15 10"></polyline></svg>`,
          items: [
            { id: "verif-overview", label: "Verification Overview", href: "#/uni-admin/verification" },
            { id: "verif-email", label: "Institutional Email Verification", href: "#/uni-admin/verification/email" },
            { id: "verif-id", label: "Student ID Verification", href: "#/uni-admin/verification/student-id" },
            { id: "verif-license", label: "Rider License Verification", href: "#/uni-admin/verification/license" },
            { id: "verif-moto", label: "Motorcycle Document Verification", href: "#/uni-admin/verification/motorcycle" },
            { id: "verif-pending", label: "Pending Requests", href: "#/uni-admin/verification/pending" },
            { id: "verif-approved", label: "Approved Requests", href: "#/uni-admin/verification/approved" },
            { id: "verif-rejected", label: "Rejected Requests", href: "#/uni-admin/verification/rejected" },
            { id: "verif-history", label: "Verification History", href: "#/uni-admin/verification/history" },
          ],
        },
        {
          id: "uni-safety",
          label: "Trust & Safety",
          href: "#/uni-admin/safety",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
          items: [
            { id: "safety-overview", label: "Safety Dashboard", href: "#/uni-admin/safety" },
            { id: "safety-incidents", label: "Incident Reports", href: "#/uni-admin/safety/incidents" },
            { id: "safety-emergencies", label: "Emergency Reports", href: "#/uni-admin/safety/emergencies" },
            { id: "safety-complaints", label: "Safety Complaints", href: "#/uni-admin/safety/complaints" },
            { id: "safety-details", label: "Report Details", href: "#/uni-admin/safety/details" },
            { id: "safety-resolved", label: "Resolved Cases", href: "#/uni-admin/safety/resolved" },
            { id: "safety-pending", label: "Pending Cases", href: "#/uni-admin/safety/pending" },
            { id: "safety-monitoring", label: "Safety Monitoring", href: "#/uni-admin/safety/monitoring" },
          ],
        },
        {
          id: "uni-comm",
          label: "Communication Center",
          href: "#/uni-admin/communication",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`,
          items: [
            { id: "comm-overview", label: "Communication Overview", href: "#/uni-admin/communication" },
            { id: "comm-notifs", label: "Notifications", href: "#/uni-admin/communication/notifications" },
            { id: "comm-send", label: "Send Notifications", href: "#/uni-admin/communication/send" },
            { id: "comm-announcements", label: "Announcements", href: "#/uni-admin/communication/announcements" },
            { id: "comm-create", label: "Create Announcement", href: "#/uni-admin/communication/create" },
            { id: "comm-broadcast", label: "University Broadcast", href: "#/uni-admin/communication/broadcast" },
            { id: "comm-history", label: "Communication History", href: "#/uni-admin/communication/history" },
            { id: "comm-templates", label: "Message Templates", href: "#/uni-admin/communication/templates" },
          ],
        },
      ],
    },
    {
      sectionTitle: "Finance & Institutional Governance",
      groups: [
        {
          id: "uni-payments",
          label: "Payments & Cost Sharing",
          href: "#/uni-admin/payments",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
          items: [
            { id: "pay-overview", label: "Financial Overview", href: "#/uni-admin/payments" },
            { id: "pay-tx", label: "Ride Transactions", href: "#/uni-admin/payments/transactions" },
            { id: "pay-cost", label: "Cost Sharing Records", href: "#/uni-admin/payments/cost-sharing" },
            { id: "pay-history", label: "Payment History", href: "#/uni-admin/payments/history" },
            { id: "pay-pending", label: "Pending Payments", href: "#/uni-admin/payments/pending" },
            { id: "pay-completed", label: "Completed Payments", href: "#/uni-admin/payments/completed" },
            { id: "pay-refunds", label: "Refund Requests", href: "#/uni-admin/payments/refunds" },
            { id: "pay-reports", label: "Financial Reports", href: "#/uni-admin/payments/reports" },
          ],
        },
        {
          id: "uni-reports",
          label: "Reports & Analytics",
          href: "#/uni-admin/reports",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,
          items: [
            { id: "rep-overview", label: "University Overview Reports", href: "#/uni-admin/reports" },
            { id: "rep-students", label: "Student Reports", href: "#/uni-admin/reports/students" },
            { id: "rep-riders", label: "Rider Reports", href: "#/uni-admin/reports/riders" },
            { id: "rep-passengers", label: "Passenger Reports", href: "#/uni-admin/reports/passengers" },
            { id: "rep-rides", label: "Ride Reports", href: "#/uni-admin/reports/rides" },
            { id: "rep-verif", label: "Verification Reports", href: "#/uni-admin/reports/verification" },
            { id: "rep-safety", label: "Safety Reports", href: "#/uni-admin/reports/safety" },
            { id: "rep-financial", label: "Financial Reports", href: "#/uni-admin/reports/financial" },
            { id: "rep-export", label: "Export Reports", href: "#/uni-admin/reports/export" },
          ],
        },
        {
          id: "uni-admins",
          label: "University Administration",
          href: "#/uni-admin/administrators",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>`,
          items: [
            { id: "adm-list", label: "University Administrators", href: "#/uni-admin/administrators" },
            { id: "adm-profiles", label: "Administrator Profiles", href: "#/uni-admin/administrators/profiles" },
            { id: "adm-staff", label: "Staff Management", href: "#/uni-admin/administrators/staff" },
            { id: "adm-permissions", label: "Role & Permissions", href: "#/uni-admin/administrators/permissions" },
            { id: "adm-activity", label: "Administrative Activity", href: "#/uni-admin/administrators/activity" },
          ],
        },
        {
          id: "uni-settings",
          label: "University Settings",
          href: "#/uni-admin/settings",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
          items: [
            { id: "set-profile", label: "University Profile Settings", href: "#/uni-admin/settings" },
            { id: "set-branding", label: "University Branding", href: "#/uni-admin/settings/branding" },
            { id: "set-domains", label: "Institutional Email Domains", href: "#/uni-admin/settings/domains" },
            { id: "set-campus", label: "Campus Settings", href: "#/uni-admin/settings/campus" },
            { id: "set-ops", label: "Operational Settings", href: "#/uni-admin/settings/operations" },
            { id: "set-policies", label: "Ride Policies", href: "#/uni-admin/settings/policies" },
            { id: "set-notifs", label: "Notification Settings", href: "#/uni-admin/settings/notifications" },
            { id: "set-security", label: "Security Settings", href: "#/uni-admin/settings/security" },
          ],
        },
        {
          id: "uni-account",
          label: "Account & Support",
          href: "#/uni-admin/account",
          icon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
          items: [
            { id: "acc-profile", label: "My Profile", href: "#/uni-admin/account/profile" },
            { id: "acc-password", label: "Change Password", href: "#/uni-admin/account/password" },
            { id: "acc-security", label: "Login Security", href: "#/uni-admin/account/security" },
            { id: "acc-sessions", label: "Active Sessions", href: "#/uni-admin/account/sessions" },
            { id: "acc-help", label: "Help Center", href: "#/uni-admin/account/help" },
            { id: "acc-contact", label: "Contact Platform Support", href: "#/uni-admin/account/contact" },
            { id: "acc-tickets", label: "Support Tickets", href: "#/uni-admin/account/tickets" },
          ],
        },
      ],
    },
  ];

  const currentHash = (typeof window !== "undefined" && window.location && window.location.hash)
    ? window.location.hash.toLowerCase().split("?")[0]
    : "";

  const isGroupActive = (group) => {
    if (activeTab === group.id) return true;
    if (group.href && currentHash === group.href.toLowerCase()) return true;
    return group.items && group.items.some((item) => {
      if (item.id === activeTab) return true;
      if (item.href && currentHash === item.href.toLowerCase()) return true;
      return false;
    });
  };

  return `
    <div class="admin-layout" id="admin-layout">
      <!-- Uni Admin Sidebar -->
      <aside class="admin-sidebar" id="admin-sidebar">
        <div class="admin-sidebar-header">
          <div class="admin-sidebar-brand-wrap" style="display: flex; align-items: center; gap: 0.75rem;">
            <div class="brand-icon" style="width: 38px; height: 38px; flex-shrink: 0; background: var(--bg-card); border: 1.5px solid var(--border-color); padding: 4px; border-radius: 9px; display: flex; align-items: center; justify-content: center; box-shadow: 0 1px 4px rgba(0,0,0,0.06);" title="${getBrandName()}">
              <img
                src="${getBrandMarkUrl()}"
                alt="${getBrandName()}"
                class="brand-dynamic-logo-img uni-admin-brand-logo-img"
                data-brand-logo-img="true"
                style="max-height: 100%; max-width: 100%; width: auto; height: auto; object-fit: contain;"
                onerror="this.src='/images/varsity-chaka-mark.svg'"
              />
            </div>
            <div class="admin-sidebar-brand-text" style="min-width: 0;">
              <div style="font-family: var(--font-heading); font-weight: 800; font-size: 0.98rem; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${uniName}">
                ${uniSlug.toUpperCase()} <span style="color: var(--primary); font-size: 0.85rem;">Admin</span>
              </div>
              <span class="badge" style="background-color: rgba(13, 148, 136, 0.15); color: var(--primary); font-size: 0.68rem; padding: 0.1rem 0.4rem; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 135px;" title="${uniName}">
                ${uniName.split(" ")[0]} Hub
              </span>
            </div>
          </div>
        </div>

        <!-- Sidebar Navigation Groups (16 Scoped Sections) -->
        <nav class="admin-sidebar-nav" id="admin-sidebar-nav" aria-label="University Admin Navigation">
          ${navSections
            .map((section) => {
              return `
                <div class="admin-sidebar-section-title">${section.sectionTitle}</div>
                <div style="display: flex; flex-direction: column; gap: 0.2rem; margin-bottom: 0.75rem;">
                  ${section.groups
                    .map((group) => {
                      const hasSub = group.items && group.items.length > 0;
                      const active = isGroupActive(group);
                      const expandedClass = active ? "expanded active" : "";
                      const groupLabel = group.label;

                      if (!hasSub) {
                        const isSingleActive = activeTab === group.id || (group.href && currentHash === group.href.toLowerCase());
                        return `
                          <div class="admin-nav-item ${isSingleActive ? "active" : ""}">
                            <a href="${group.href}" title="${groupLabel}" data-tooltip="${groupLabel}">
                              <span class="nav-icon">${group.icon}</span>
                              <span class="nav-label">${groupLabel}</span>
                            </a>
                          </div>
                        `;
                      }

                      return `
                        <div class="admin-nav-group ${expandedClass}" data-group="${group.id}">
                          <button class="admin-nav-group-header" data-toggle="${group.id}" aria-expanded="${active ? "true" : "false"}" title="${groupLabel}" data-tooltip="${groupLabel}">
                            <span class="group-title">
                              <span class="nav-icon">${group.icon}</span>
                              <span class="nav-label">${groupLabel}</span>
                            </span>
                            <span class="chevron">▶</span>
                          </button>
                          <ul class="admin-nav-group-items">
                            ${group.items
                              .map((sub) => {
                                const isSubActive = activeTab === sub.id || (sub.href && currentHash === sub.href.toLowerCase());
                                return `
                                  <li class="admin-nav-item sub-item ${isSubActive ? "active" : ""}">
                                    <a href="${sub.href}" title="${sub.label}">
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
              `;
            })
            .join("")}
        </nav>

        <!-- Standardized 2-Button Footer -->
        <div class="admin-sidebar-footer">
          <div class="admin-sidebar-footer-full">
            <a href="#/" class="sidebar-footer-public-btn admin-sidebar-public-btn" id="uni-sidebar-public-btn" title="Public Site">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
              </svg>
              <span>Public Site</span>
            </a>
            <button id="uni-sidebar-logout-btn" class="sidebar-footer-logout-btn admin-sidebar-logout-btn" title="Log Out">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>Log Out</span>
            </button>
          </div>

          <div class="admin-sidebar-footer-mini">
            <a href="#/" class="sidebar-mini-public-btn admin-sidebar-public-btn" title="Public Site" aria-label="Public Site">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line></svg>
            </a>
            <button id="uni-sidebar-mini-logout-btn" class="sidebar-mini-logout-btn admin-sidebar-logout-btn" title="Log Out" aria-label="Log Out">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline></svg>
            </button>
          </div>
        </div>
      </aside>

      <!-- Backdrop for mobile drawer -->
      <div class="admin-sidebar-backdrop" id="admin-sidebar-backdrop"></div>

      <!-- Main Container -->
      <div class="admin-main">
        <!-- University Admin Topbar -->
        <header class="admin-topbar">
          <div class="admin-topbar-left" style="display: flex; align-items: center; gap: 0.85rem; min-width: 0;">
            <button id="admin-sidebar-toggle" class="mobile-toggle" aria-label="Toggle navigation" style="display: inline-flex; align-items: center; justify-content: center; background: none; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 0.4rem; cursor: pointer; color: var(--text-main);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
            <div style="display: flex; align-items: center; gap: 0.65rem; min-width: 0;">
              <h2 class="admin-topbar-title" style="font-size: 1.12rem; font-weight: 800; margin: 0; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; letter-spacing: -0.01em;">${pageTitle}</h2>
              <span class="badge" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff; font-size: 0.72rem; padding: 0.18rem 0.55rem; font-weight: 700; border: 1px solid rgba(56, 182, 255, 0.25); white-space: nowrap;">
                ${uniSlug.toUpperCase()} Tenant
              </span>
            </div>
          </div>

          <div class="admin-topbar-right" style="display: flex; align-items: center; gap: 0.65rem;">
            <!-- Global Search Trigger -->
            <button id="uni-header-search-btn" class="admin-topbar-icon-btn admin-search-trigger" title="Quick Search (Cmd+K)" aria-label="Search" style="display: inline-flex; align-items: center; gap: 0.55rem; padding: 0.42rem 0.85rem; min-width: 200px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: var(--radius-md); color: var(--text-muted); cursor: pointer; box-shadow: var(--shadow-xs);">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--text-muted); flex-shrink: 0;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              <span style="font-size: 0.78rem; font-weight: 500; flex: 1; text-align: left;" class="search-label-desktop">Search ${uniSlug.toUpperCase()} campus...</span>
              <kbd style="font-size: 0.68rem; font-weight: 700; background: var(--bg-subtle); padding: 0.12rem 0.38rem; border-radius: 4px; border: 1px solid var(--border-subtle); color: var(--text-light); font-family: inherit;">⌘K</kbd>
            </button>

            <!-- Language Switcher -->
            <div class="admin-header-dropdown-wrap" id="uni-lang-wrap" style="position: relative;">
              <button id="uni-lang-btn" class="btn btn-sm btn-outline admin-lang-btn" style="display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.78rem; font-weight: 700; padding: 0.42rem 0.75rem; border-radius: var(--radius-md); border: 1px solid var(--border-subtle); background: var(--bg-card); color: var(--text-main); cursor: pointer;" aria-haspopup="true" aria-expanded="false" title="Language">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
                <span id="uni-lang-current-label">${currentLang === 'bn' ? 'বাংলা' : 'English'}</span>
              </button>
            </div>

            <!-- Light / Dark Mode Toggle -->
            <button id="uni-theme-toggle-btn" class="admin-topbar-icon-btn" title="Toggle Theme" aria-label="Toggle theme" style="display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: var(--radius-md); color: var(--text-main); cursor: pointer;">
              <span class="theme-icon-light" style="${currentTheme === 'dark' ? 'display: none;' : 'display: inline-flex;'}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
              </span>
              <span class="theme-icon-dark" style="${currentTheme === 'dark' ? 'display: inline-flex;' : 'display: none;'}">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line></svg>
              </span>
            </button>

            <!-- Notifications Bell -->
            <div class="admin-header-dropdown-wrap" style="position: relative;">
              <a href="#/uni-admin/communication/notifications" class="admin-topbar-icon-btn" title="Campus Alerts" aria-label="Notifications" style="display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border: 1px solid var(--border-subtle); background: var(--bg-card); border-radius: var(--radius-md); color: var(--text-main); text-decoration: none; position: relative;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                <span id="uni-notif-badge" style="position: absolute; top: -3px; right: -3px; background: #38b6ff; color: #fff; font-size: 0.65rem; font-weight: 800; border-radius: 9999px; min-width: 17px; height: 17px; display: inline-flex; align-items: center; justify-content: center; padding: 0 4px; border: 2px solid var(--bg-card);">Live</span>
              </a>
            </div>

            <!-- Uni Admin Avatar & Dropdown -->
            <div class="admin-header-dropdown-wrap" id="uni-profile-wrap" style="position: relative;">
              <button id="uni-profile-btn" class="admin-topbar-avatar-btn" aria-haspopup="true" aria-expanded="false" title="Account Menu" style="width: 36px; height: 36px; border-radius: 50%; padding: 0; border: 2px solid var(--border-subtle); background: linear-gradient(135deg, #0284c7, #38b6ff); color: #fff; font-weight: 800; font-size: 0.82rem; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-sm); flex-shrink: 0;">
                ${adminInitials}
              </button>
              <div class="admin-dropdown-menu" id="uni-profile-menu" style="display: none; position: absolute; right: 0; top: calc(100% + 8px); width: 250px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); padding: 0.5rem; z-index: 500;">
                <div style="padding: 0.6rem 0.75rem; border-bottom: 1px solid var(--border-subtle); margin-bottom: 0.35rem;">
                  <div style="font-weight: 800; color: var(--text-main); font-size: 0.9rem;">${adminName}</div>
                  <div style="font-size: 0.75rem; color: var(--text-muted);">${user.email || 'uniadmin@institution.edu.bd'}</div>
                  <span class="badge" style="background: rgba(56, 182, 255, 0.15); color: #38b6ff; font-size: 0.68rem; margin-top: 0.35rem; display: inline-block;">
                    ${uniSlug.toUpperCase()} Campus Administrator
                  </span>
                </div>
                <a href="#/uni-admin/account/profile" class="admin-dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); font-size: 0.82rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  <span>My Profile</span>
                </a>
                <a href="#/uni-admin/settings" class="admin-dropdown-item" style="display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); text-decoration: none; color: var(--text-main); font-size: 0.82rem;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                  <span>University Settings</span>
                </a>
                <div style="height: 1px; background: var(--border-subtle); margin: 0.35rem 0;"></div>
                <button id="uni-topbar-logout-btn" class="admin-dropdown-item danger" style="width: 100%; border: none; background: transparent; cursor: pointer; text-align: left; display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 0.65rem; border-radius: var(--radius-md); color: #ef4444; font-size: 0.82rem; font-weight: 600;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- Dynamic Content Body -->
        <main class="admin-content-area" id="admin-content-area">
          ${contentHtml}
        </main>
      </div>
    </div>
  `;
}

export function initUniAdminLayoutEvents() {
  const toggleBtn = document.getElementById("admin-sidebar-toggle");
  const sidebar = document.getElementById("admin-sidebar");
  const adminLayout = document.querySelector(".admin-layout");
  const logoutBtn = document.getElementById("uni-sidebar-logout-btn");
  const miniLogoutBtn = document.getElementById("uni-sidebar-mini-logout-btn");
  const topbarLogoutBtn = document.getElementById("uni-topbar-logout-btn");
  const backdrop = document.getElementById("admin-sidebar-backdrop");
  const themeToggle = document.getElementById("uni-theme-toggle-btn");
  const profileBtn = document.getElementById("uni-profile-btn");
  const profileMenu = document.getElementById("uni-profile-menu");

  // Restore saved desktop sidebar collapse state
  const savedCollapsed = localStorage.getItem("varsity_admin_sidebar_collapsed");
  if (savedCollapsed === "true" && window.innerWidth > 768 && sidebar && adminLayout) {
    sidebar.classList.add("collapsed");
    adminLayout.classList.add("sidebar-collapsed");
  }

  // Sidebar toggle
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const layout = document.getElementById("admin-layout") || document.querySelector(".admin-layout");
      const isMobile = window.innerWidth <= 768;

      if (isMobile) {
        sidebar.classList.toggle("active");
        if (backdrop) backdrop.classList.toggle("active", sidebar.classList.contains("active"));
      } else {
        const isCurrentlyCollapsed = sidebar.classList.contains("collapsed") || (layout && layout.classList.contains("sidebar-collapsed"));
        if (!isCurrentlyCollapsed) {
          document.querySelectorAll(".admin-nav-group.expanded").forEach((group) => {
            group.classList.remove("expanded");
            const headerBtn = group.querySelector(".admin-nav-group-header");
            if (headerBtn) headerBtn.setAttribute("aria-expanded", "false");
          });
          if (layout) layout.classList.add("sidebar-collapsed");
          sidebar.classList.add("collapsed");
          localStorage.setItem("varsity_admin_sidebar_collapsed", "true");
        } else {
          if (layout) layout.classList.remove("sidebar-collapsed");
          sidebar.classList.remove("collapsed");
          localStorage.setItem("varsity_admin_sidebar_collapsed", "false");
        }
      }
    });
  }

  if (backdrop && sidebar) {
    backdrop.addEventListener("click", () => {
      sidebar.classList.remove("active");
      backdrop.classList.remove("active");
    });
  }

  // Accordion sub-menus
  document.querySelectorAll(".admin-nav-group-header").forEach((headerBtn) => {
    headerBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const group = headerBtn.closest(".admin-nav-group");
      if (!group) return;

      const isExpanded = group.classList.contains("expanded");
      document.querySelectorAll(".admin-nav-group.expanded").forEach((other) => {
        if (other !== group) {
          other.classList.remove("expanded");
          const otherBtn = other.querySelector(".admin-nav-group-header");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        }
      });

      if (isExpanded) {
        group.classList.remove("expanded");
        headerBtn.setAttribute("aria-expanded", "false");
      } else {
        group.classList.add("expanded");
        headerBtn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Profile Menu
  if (profileBtn && profileMenu) {
    profileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = profileMenu.style.display === "block";
      profileMenu.style.display = isOpen ? "none" : "block";
    });
    document.addEventListener("click", () => {
      profileMenu.style.display = "none";
    });
  }

  // Theme Toggle
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      if (typeof toggleTheme === "function") {
        const newTheme = toggleTheme();
        const lightIcons = document.querySelectorAll(".theme-icon-light");
        const darkIcons = document.querySelectorAll(".theme-icon-dark");
        lightIcons.forEach(el => el.style.display = newTheme === "dark" ? "none" : "inline-flex");
        darkIcons.forEach(el => el.style.display = newTheme === "dark" ? "inline-flex" : "none");
        showAdminToast(`Theme set to ${newTheme} mode`, "info");
      }
    });
  }

  // Logout Handlers
  const doLogout = async () => {
    try {
      await fetchWithAuth("/api/v1/auth/logout", { method: "POST" });
    } catch (e) {
      // Continue clear
    }
    clearAuth();
    window.location.hash = "#/login";
  };

  if (logoutBtn) logoutBtn.addEventListener("click", doLogout);
  if (miniLogoutBtn) miniLogoutBtn.addEventListener("click", doLogout);
  if (topbarLogoutBtn) topbarLogoutBtn.addEventListener("click", doLogout);
}
