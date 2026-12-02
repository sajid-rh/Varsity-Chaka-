import React from "react";
import ReactDOM from "react-dom/client";
import { renderNavbar, initNavbarEvents } from "./components/Navbar.js";
import { renderFooter } from "./components/Footer.js";
import { renderPhase2Modal, initPhase2ModalEvents } from "./components/Phase2Modal.js";
import { renderUserLayout, initUserLayoutEvents } from "./components/UserLayout.js";
import { isAuthenticated, isAdmin, isUniversityAdmin, isSuperAdmin, getUser, isApprovedRider } from "./utils/auth.js";
import { t } from "./utils/i18n.js";

import { renderHomePage, initHomePageEvents } from "./pages/Home.js";
import { renderAboutPage } from "./pages/About.js";
import { renderHowItWorksPage } from "./pages/HowItWorks.js";
import { renderSafetyPage } from "./pages/Safety.js";
import { renderUniversitiesPage, initUniversitiesEvents } from "./pages/Universities.js";
import { renderFAQPage, initFAQEvents } from "./pages/FAQ.js";
import { renderContactPage, initContactEvents } from "./pages/Contact.js";

// Authentication & Account Pages (Phase 2)
import { renderRegisterPage, initRegisterEvents } from "./pages/Register.js";
import { renderLoginPage, initLoginEvents } from "./pages/Login.js";
import { renderForgotPassword, initForgotPassword } from "./pages/ForgotPassword.js";
import { renderResetPassword, initResetPassword } from "./pages/ResetPassword.js";
import { renderActivateAccountPage, initActivateAccountEvents } from "./pages/ActivateAccount.js";
import { renderVerifyEmailPage, initVerifyEmailEvents } from "./pages/VerifyEmail.js";
import { renderAccountPage, initAccountEvents } from "./pages/Account.js";

// Phase 4: Functional University Motorcycle Ride-Sharing Platform
import { renderDashboardPage, initDashboardEvents, destroyDashboardEvents } from "./pages/Dashboard.js";
import { renderProfilePage, initProfileEvents } from "./pages/Profile.js";
import { renderBecomeRiderPage, initBecomeRiderEvents } from "./pages/BecomeRider.js";
import { renderMotorcyclesPage, initMotorcyclesEvents } from "./pages/Motorcycles.js";
import { renderOfferRidePage, initOfferRideEvents } from "./pages/OfferRide.js";
import { renderFindRidePage, initFindRideEvents } from "./pages/FindRide.js";
import { renderRideDetailsPage, initRideDetailsEvents } from "./pages/RideDetails.js";
import { renderCheckoutPage, initCheckoutEvents } from "./pages/CheckoutPage.jsx";
import { renderMyRidesPage, initMyRidesEvents } from "./pages/MyRides.js";
import { renderNotificationsPage, initNotificationsEvents } from "./pages/Notifications.js";

// Advanced Passenger Portal Pages
import {
  renderPassengerLiveMapPage,
  initPassengerLiveMapEvents,
  destroyPassengerLiveMapEvents,
} from "./pages/passenger/PassengerLiveMap.js";
import {
  renderMyBookingsPage,
  initMyBookingsEvents,
  renderUpcomingRidesPage,
  initUpcomingRidesEvents,
  renderRideHistoryPage,
  initRideHistoryEvents,
  renderSavedRoutesPage,
  initSavedRoutesEvents,
} from "./pages/passenger/PassengerJourneys.js";
import {
  renderContributionsPage,
  initContributionsEvents,
  renderTripExpensesPage,
  initTripExpensesEvents,
  renderMyReviewsPage,
  initMyReviewsEvents,
} from "./pages/passenger/PassengerCostSharing.js";
import {
  renderSafetyCenterPage,
  initSafetyCenterEvents,
  renderEmergencyContactsPage,
  initEmergencyContactsEvents,
  renderReportIncidentPage,
  initReportIncidentEvents,
} from "./pages/passenger/PassengerSafety.js";
import {
  renderStudentVerificationPage,
  initStudentVerificationEvents,
  renderMessagesSupportPage,
  initMessagesSupportEvents,
  renderHelpFaqsPage,
  initHelpFaqsEvents,
  renderContactSupportPage,
  initContactSupportEvents,
} from "./pages/passenger/PassengerAccountHelp.js";
import { renderMessagesPage, initMessagesEvents } from "./pages/Messages.js";

// Advanced Rider Portal Pages
import {
  renderPassengerRequestsPage,
  initPassengerRequestsEvents,
  renderMyOfferedRidesPage,
  initMyOfferedRidesEvents,
  renderBookingRequestsPage,
  initBookingRequestsEvents,
  renderUpcomingTripsPage,
  initUpcomingTripsEvents,
  renderActiveTripsPage,
  initActiveTripsEvents,
  renderTripHistoryPage,
  initTripHistoryEvents,
} from "./pages/rider/RiderDispatch.js";
import {
  renderVehicleDocumentsPage,
  initVehicleDocumentsEvents,
  renderRiderVerificationStatusPage,
  initRiderVerificationStatusEvents,
} from "./pages/rider/RiderVehicles.js";
import {
  renderFuelContributionsPage,
  initFuelContributionsEvents,
  renderRiderExpensesPage,
  initRiderExpensesEvents,
  renderRiderReviewsPage,
  initRiderReviewsEvents,
} from "./pages/rider/RiderCostSharing.js";
import {
  renderRiderPaymentCollectedPage,
  initRiderPaymentCollectedEvents,
} from "./pages/rider/RiderPaymentCollected.js";
import {
  renderRiderSafetyPage,
  initRiderSafetyEvents,
  renderRiderEmergencyContactsPage,
  initRiderEmergencyContactsEvents,
  renderRiderReportIncidentPage,
  initRiderReportIncidentEvents,
  renderRiderHelpFaqsPage,
  initRiderHelpFaqsEvents,
  renderRiderMessagesSupportPage,
  initRiderMessagesSupportEvents,
  renderRiderContactSupportPage,
  initRiderContactSupportEvents,
} from "./pages/rider/RiderSafetyHelp.js";


// Admin Portal Pages (Phase 3 Enterprise Architecture - 22 Areas)
import { renderAdminLoginPage, initAdminLoginEvents } from "./pages/admin/AdminLogin.js";
import { renderAdminDashboardPage, initAdminDashboardEvents } from "./pages/admin/AdminDashboard.js";
import { renderAdminUsersPage, initAdminUsersEvents } from "./pages/admin/AdminUsers.js";
import { renderAdminUserAddPage, initAdminUserAddEvents } from "./pages/admin/AdminUserAdd.js";
import { renderAdminUniversitiesPage, initAdminUniversitiesEvents } from "./pages/admin/AdminUniversities.js";
import { renderAdminUniversityAddPage, initAdminUniversityAddEvents } from "./pages/admin/AdminUniversityAdd.js";
import { renderAdminVerificationPage, initAdminVerificationEvents } from "./pages/admin/AdminVerification.js";
import {
  renderAdminRidersPage,
  initAdminRidersEvents,
  renderAdminPassengersPage,
  initAdminPassengersEvents,
} from "./pages/admin/AdminRidersPassengers.js";
import {
  renderAdminRidesPage,
  initAdminRidesEvents,
  renderAdminMatchingPage,
  initAdminMatchingEvents,
} from "./pages/admin/AdminRidesMatching.js";
import {
  renderAdminSafetyPage,
  initAdminSafetyEvents,
  renderAdminSupportPage,
  initAdminSupportEvents,
} from "./pages/admin/AdminSafetySupport.js";
import {
  renderAdminNotificationsPage,
  renderAdminAnnouncementsPage,
  renderAdminCommunicationPage,
  initAdminCommunicationEvents,
} from "./pages/admin/AdminCommunication.js";
import {
  renderAdminPaymentsPage,
  initAdminPaymentsEvents,
  renderAdminPromotionsPage,
  initAdminPromotionsEvents,
} from "./pages/admin/AdminFinancePromotions.js";
import {
  renderAdminAnalyticsPage,
  initAdminAnalyticsEvents,
  renderAdminContentPage,
  initAdminContentEvents,
} from "./pages/admin/AdminAnalyticsContent.js";
import {
  renderAdminAuditLogsPage,
  initAdminAuditLogsEvents,
  renderAdminSettingsPage,
  initAdminSettingsEvents,
  renderAdminAccessPage,
  initAdminAccessEvents,
  renderAdminHealthPage,
  initAdminHealthEvents,
  renderAdminConfigPage,
  initAdminConfigEvents,
} from "./pages/admin/AdminSystemGovernance.js";

// University Admin Portal Pages (16 Areas - Shared Design System & Multi-Tenant Scoping)
import { renderUniAdminDashboardPage, initUniAdminDashboardEvents } from "./pages/uni-admin/UniAdminDashboard.js";
import { renderUniAdminUsersPage, initUniAdminUsersEvents } from "./pages/uni-admin/UniAdminUsers.js";
import { renderUniAdminStudentsPage, initUniAdminStudentsEvents } from "./pages/uni-admin/UniAdminStudents.js";
import { renderUniAdminRidersPage, initUniAdminRidersEvents } from "./pages/uni-admin/UniAdminRiders.js";
import { renderUniAdminPassengersPage, initUniAdminPassengersEvents } from "./pages/uni-admin/UniAdminPassengers.js";
import { renderUniAdminRidesPage, initUniAdminRidesEvents } from "./pages/uni-admin/UniAdminRides.js";
import { renderUniAdminCampusPage, initUniAdminCampusEvents } from "./pages/uni-admin/UniAdminCampus.js";
import { renderUniAdminVerificationPage, initUniAdminVerificationEvents } from "./pages/uni-admin/UniAdminVerification.js";
import { renderUniAdminSafetyPage, initUniAdminSafetyEvents } from "./pages/uni-admin/UniAdminSafety.js";
import { renderUniAdminCommunicationPage, initUniAdminCommunicationEvents } from "./pages/uni-admin/UniAdminCommunication.js";
import { renderUniAdminFinancePage, initUniAdminFinanceEvents } from "./pages/uni-admin/UniAdminFinance.js";
import { renderUniAdminReportsPage, initUniAdminReportsEvents } from "./pages/uni-admin/UniAdminReports.js";
import { renderUniAdminGovernancePage, initUniAdminGovernanceEvents } from "./pages/uni-admin/UniAdminGovernance.js";
import { renderUniAdminSettingsPage, initUniAdminSettingsEvents } from "./pages/uni-admin/UniAdminSettings.js";
import { renderUniAdminAccountPage, initUniAdminAccountEvents } from "./pages/uni-admin/UniAdminAccount.js";

const routes = {
  // Public Pages (Phase 1)
  home: {
    title: "Varsity Chaka | University Motorcycle Ride-Sharing",
    render: renderHomePage,
    init: () => {
      initHomePageEvents();
    },
  },
  about: {
    title: "About Us | Varsity Chaka",
    render: renderAboutPage,
  },
  "how-it-works": {
    title: "How It Works | Varsity Chaka",
    render: renderHowItWorksPage,
  },
  safety: {
    title: "Safety Charter | Varsity Chaka",
    render: renderSafetyPage,
  },
  universities: {
    title: "Supported Universities | Varsity Chaka",
    render: renderUniversitiesPage,
    init: () => {
      initUniversitiesEvents();
    },
  },
  faq: {
    title: "Frequently Asked Questions | Varsity Chaka",
    render: renderFAQPage,
    init: () => {
      initFAQEvents();
    },
  },
  contact: {
    title: "Campus Support & Contact | Varsity Chaka",
    render: renderContactPage,
    init: () => {
      initContactEvents();
    },
  },

  // Unified Auth Pages (Log In | Sign Up)
  register: {
    title: "Sign Up | Varsity Chaka",
    render: () => renderLoginPage("signup"),
    standalone: true,
    init: () => {
      initLoginEvents("signup");
    },
  },
  signup: {
    title: "Sign Up | Varsity Chaka",
    render: () => renderLoginPage("signup"),
    standalone: true,
    init: () => {
      initLoginEvents("signup");
    },
  },
  login: {
    title: "Sign In | Varsity Chaka",
    render: () => renderLoginPage("login"),
    standalone: true,
    init: () => {
      initLoginEvents("login");
    },
  },
  "admin/login": {
    title: "Admin Command Portal | Varsity Chaka",
    render: () => renderLoginPage("login"),
    standalone: true,
    init: () => {
      initLoginEvents("login");
    },
  },
  "uni-admin/login": {
    title: "University Admin Sign In | Varsity Chaka",
    render: () => renderLoginPage("login"),
    standalone: true,
    init: () => {
      initLoginEvents("login");
    },
  },
  "forgot-password": {
    title: "Forgot Password | Varsity Chaka",
    render: renderForgotPassword,
    standalone: true,
    init: () => {
      initForgotPassword();
    },
  },
  "reset-password": {
    title: "Reset Password | Varsity Chaka",
    render: renderResetPassword,
    standalone: true,
    init: () => {
      initResetPassword();
    },
  },
  "activate-account": {
    title: "Activate University Admin Account | Varsity Chaka",
    render: renderActivateAccountPage,
    standalone: true,
    init: () => {
      initActivateAccountEvents();
    },
  },
  activate: {
    title: "Activate University Admin Account | Varsity Chaka",
    render: renderActivateAccountPage,
    standalone: true,
    init: () => {
      initActivateAccountEvents();
    },
  },
  "verify-email": {
    title: "Verify University Email | Varsity Chaka",
    render: renderVerifyEmailPage,
    init: () => {
      initVerifyEmailEvents();
    },
  },
  account: {
    title: "My Account | Varsity Chaka",
    render: renderAccountPage,
    protected: true,
    init: () => {
      initAccountEvents();
    },
  },

  // Phase 4: Student & Rider Platform Routes
  dashboard: {
    title: "Student Mobility Dashboard | Varsity Chaka",
    render: renderDashboardPage,
    protected: true,
    init: () => {
      initDashboardEvents();
    },
    destroy: () => {
      destroyDashboardEvents();
    },
  },
  profile: {
    title: "My Profile & Verification | Varsity Chaka",
    render: renderProfilePage,
    protected: true,
    init: () => {
      initProfileEvents();
    },
  },
  "become-a-rider": {
    title: "Apply to Become a Verified Rider | Varsity Chaka",
    render: renderBecomeRiderPage,
    protected: true,
    init: () => {
      initBecomeRiderEvents();
    },
  },
  "become-rider": {
    title: "Apply to Become a Verified Rider | Varsity Chaka",
    render: renderBecomeRiderPage,
    protected: true,
    init: () => {
      initBecomeRiderEvents();
    },
  },
  "my-motorcycles": {
    title: "My Registered Motorcycles | Varsity Chaka",
    render: renderMotorcyclesPage,
    protected: true,
    init: () => {
      initMotorcyclesEvents();
    },
  },
  motorcycles: {
    title: "My Registered Motorcycles | Varsity Chaka",
    render: renderMotorcyclesPage,
    protected: true,
    init: () => {
      initMotorcyclesEvents();
    },
  },
  "offer-ride": {
    title: "Offer a Campus Ride | Varsity Chaka",
    render: renderOfferRidePage,
    protected: true,
    init: () => {
      initOfferRideEvents();
    },
  },
  "find-ride": {
    title: "Find a University Ride | Varsity Chaka",
    render: renderFindRidePage,
    init: () => {
      initFindRideEvents();
    },
  },
  "rides/details": {
    title: "Ride Details | Varsity Chaka",
    render: renderRideDetailsPage,
    init: () => {
      initRideDetailsEvents();
    },
  },
  checkout: {
    title: "Payment Gateway · bKash & Banking | Varsity Chaka",
    render: renderCheckoutPage,
    protected: true,
    init: () => {
      initCheckoutEvents();
    },
  },
  payment: {
    title: "Payment Gateway · bKash & Banking | Varsity Chaka",
    render: renderCheckoutPage,
    protected: true,
    init: () => {
      initCheckoutEvents();
    },
  },
  "my-rides": {
    title: "My Rides & Requests | Varsity Chaka",
    render: renderMyRidesPage,
    protected: true,
    init: () => {
      initMyRidesEvents();
    },
  },
  notifications: {
    title: "Notifications | Varsity Chaka",
    render: renderNotificationsPage,
    protected: true,
    init: () => {
      initNotificationsEvents();
    },
  },

  // Advanced Passenger Portal Routes
  "live-map": {
    title: "Live Ride Map | Varsity Chaka",
    render: renderPassengerLiveMapPage,
    protected: true,
    init: () => {
      initPassengerLiveMapEvents();
    },
    destroy: () => {
      destroyPassengerLiveMapEvents();
    },
  },
  "my-bookings": {
    title: "My Bookings | Varsity Chaka",
    render: renderMyBookingsPage,
    protected: true,
    init: () => {
      initMyBookingsEvents();
    },
  },
  "upcoming-rides": {
    title: "Upcoming Rides | Varsity Chaka",
    render: renderUpcomingRidesPage,
    protected: true,
    init: () => {
      initUpcomingRidesEvents();
    },
  },
  "ride-history": {
    title: "Ride History | Varsity Chaka",
    render: renderRideHistoryPage,
    protected: true,
    init: () => {
      initRideHistoryEvents();
    },
  },
  "saved-routes": {
    title: "Saved Routes | Varsity Chaka",
    render: renderSavedRoutesPage,
    protected: true,
    init: () => {
      initSavedRoutesEvents();
    },
  },
  "messages": {
    title: "Messages | Varsity Chaka",
    render: renderMessagesPage,
    protected: true,
    init: () => {
      initMessagesEvents();
    },
  },
  "messages-support": {
    title: "Messages & Support | Varsity Chaka",
    render: renderMessagesSupportPage,
    protected: true,
    init: () => {
      initMessagesSupportEvents();
    },
  },
  "my-contributions": {
    title: "My Fuel Contributions | Varsity Chaka",
    render: renderContributionsPage,
    protected: true,
    init: () => {
      initContributionsEvents();
    },
  },
  "trip-expenses": {
    title: "Trip Expenses & Savings | Varsity Chaka",
    render: renderTripExpensesPage,
    protected: true,
    init: () => {
      initTripExpensesEvents();
    },
  },
  "my-reviews": {
    title: "My Reviews | Varsity Chaka",
    render: renderMyReviewsPage,
    protected: true,
    init: () => {
      initMyReviewsEvents();
    },
  },
  "safety-center": {
    title: "Safety Center & Charter | Varsity Chaka",
    render: renderSafetyCenterPage,
    protected: true,
    init: () => {
      initSafetyCenterEvents();
    },
  },
  "emergency-contacts": {
    title: "Emergency Contacts | Varsity Chaka",
    render: renderEmergencyContactsPage,
    protected: true,
    init: () => {
      initEmergencyContactsEvents();
    },
  },
  "report-incident": {
    title: "Report an Incident | Varsity Chaka",
    render: renderReportIncidentPage,
    protected: true,
    init: () => {
      initReportIncidentEvents();
    },
  },
  "student-verification": {
    title: "Student Verification | Varsity Chaka",
    render: renderStudentVerificationPage,
    protected: true,
    init: () => {
      initStudentVerificationEvents();
    },
  },
  "help-faqs": {
    title: "Help & FAQs | Varsity Chaka",
    render: renderHelpFaqsPage,
    protected: true,
    init: () => {
      initHelpFaqsEvents();
    },
  },
  "contact-support": {
    title: "Contact Support | Varsity Chaka",
    render: renderContactSupportPage,
    protected: true,
    init: () => {
      initContactSupportEvents();
    },
  },

  // Advanced Rider Portal Routes
  "passenger-requests": {
    title: "Passenger Requests | Varsity Chaka",
    render: renderPassengerRequestsPage,
    protected: true,
    init: () => {
      initPassengerRequestsEvents();
    },
  },
  "my-offered-rides": {
    title: "My Offered Rides | Varsity Chaka",
    render: renderMyOfferedRidesPage,
    protected: true,
    init: () => {
      initMyOfferedRidesEvents();
    },
  },
  "booking-requests": {
    title: "Booking Requests | Varsity Chaka",
    render: renderBookingRequestsPage,
    protected: true,
    init: () => {
      initBookingRequestsEvents();
    },
  },
  "upcoming-trips": {
    title: "Upcoming Trips | Varsity Chaka",
    render: renderUpcomingTripsPage,
    protected: true,
    init: () => {
      initUpcomingTripsEvents();
    },
  },
  "active-trips": {
    title: "Active Trips | Varsity Chaka",
    render: renderActiveTripsPage,
    protected: true,
    init: () => {
      initActiveTripsEvents();
    },
  },
  "trip-history": {
    title: "Trip History | Varsity Chaka",
    render: renderTripHistoryPage,
    protected: true,
    init: () => {
      initTripHistoryEvents();
    },
  },
  "vehicle-documents": {
    title: "Vehicle Documents | Varsity Chaka",
    render: renderVehicleDocumentsPage,
    protected: true,
    init: () => {
      initVehicleDocumentsEvents();
    },
  },
  "rider-verification": {
    title: "Rider Verification | Varsity Chaka",
    render: renderRiderVerificationStatusPage,
    protected: true,
    init: () => {
      initRiderVerificationStatusEvents();
    },
  },
  "rider-messages": {
    title: "Rider Messages & Support | Varsity Chaka",
    render: renderRiderMessagesSupportPage,
    protected: true,
    init: () => {
      initRiderMessagesSupportEvents();
    },
  },
  "fuel-contributions": {
    title: "Fuel Contributions | Varsity Chaka",
    render: renderFuelContributionsPage,
    protected: true,
    init: () => {
      initFuelContributionsEvents();
    },
  },
  "payment-collected": {
    title: "Fair Collected | Varsity Chaka",
    render: renderRiderPaymentCollectedPage,
    protected: true,
    init: () => {
      initRiderPaymentCollectedEvents();
    },
  },
  "rider-expenses": {
    title: "Rider Trip Expenses | Varsity Chaka",
    render: renderRiderExpensesPage,
    protected: true,
    init: () => {
      initRiderExpensesEvents();
    },
  },
  "rider-reviews": {
    title: "Rider Reviews | Varsity Chaka",
    render: renderRiderReviewsPage,
    protected: true,
    init: () => {
      initRiderReviewsEvents();
    },
  },
  "rider-safety": {
    title: "Rider Safety Center | Varsity Chaka",
    render: renderRiderSafetyPage,
    protected: true,
    init: () => {
      initRiderSafetyEvents();
    },
  },
  "rider-emergency-contacts": {
    title: "Rider Emergency Contacts | Varsity Chaka",
    render: renderRiderEmergencyContactsPage,
    protected: true,
    init: () => {
      initRiderEmergencyContactsEvents();
    },
  },
  "rider-report-incident": {
    title: "Report an Incident | Varsity Chaka",
    render: renderRiderReportIncidentPage,
    protected: true,
    init: () => {
      initRiderReportIncidentEvents();
    },
  },
  "rider-help-faqs": {
    title: "Rider Help & FAQs | Varsity Chaka",
    render: renderRiderHelpFaqsPage,
    protected: true,
    init: () => {
      initRiderHelpFaqsEvents();
    },
  },
  "rider-contact-support": {
    title: "Contact Campus Support | Varsity Chaka",
    render: renderRiderContactSupportPage,
    protected: true,
    init: () => {
      initRiderContactSupportEvents();
    },
  },


  // Admin Portal Routes (Phase 3 Enterprise Architecture - 22 Areas)
  "admin/login": {
    title: "Sign In | Varsity Chaka",
    render: () => {
      window.location.hash = "#/login?admin=1";
      return "";
    },
  },
  // 1. Dashboard
  admin: {
    title: "Executive Command Center | Varsity Chaka Admin",
    render: renderAdminDashboardPage,
    adminProtected: true,
    init: () => {
      initAdminDashboardEvents();
    },
  },
  "admin/dashboard": {
    title: "Executive Command Center | Varsity Chaka Admin",
    render: renderAdminDashboardPage,
    adminProtected: true,
    init: () => {
      initAdminDashboardEvents();
    },
  },
  // 2. User Management
  "admin/users": {
    title: "User Directory | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("all"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("all");
    },
  },
  "admin/users/students": {
    title: "Students & Passengers | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("students"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("students");
    },
  },
  "admin/users/riders": {
    title: "Campus Riders | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("riders"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("riders");
    },
  },
  "admin/users/administrators": {
    title: "Administrators | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("administrators"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("administrators");
    },
  },
  "admin/users/admins": {
    title: "Administrators | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("administrators"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("administrators");
    },
  },
  "admin/users/suspended": {
    title: "Suspended Users | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("suspended"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("suspended");
    },
  },
  "admin/users/activity": {
    title: "User Account Activity | Varsity Chaka Admin",
    render: () => renderAdminUsersPage("activity"),
    adminProtected: true,
    init: () => {
      initAdminUsersEvents("activity");
    },
  },
  "admin/users/add": {
    title: "Add User Account | Varsity Chaka Admin",
    render: renderAdminUserAddPage,
    adminProtected: true,
    init: () => {
      initAdminUserAddEvents();
    },
  },

  // 3. University Management
  "admin/universities": {
    title: "University Tenants | Varsity Chaka Admin",
    render: () => renderAdminUniversitiesPage("all"),
    adminProtected: true,
    init: () => {
      initAdminUniversitiesEvents("all");
    },
  },
  "admin/universities/add": {
    title: "Add University Tenant | Varsity Chaka Admin",
    render: renderAdminUniversityAddPage,
    adminProtected: true,
    init: () => {
      initAdminUniversityAddEvents();
    },
  },
  "admin/universities/new": {
    title: "Add University Tenant | Varsity Chaka Admin",
    render: renderAdminUniversityAddPage,
    adminProtected: true,
    init: () => {
      initAdminUniversityAddEvents();
    },
  },
  "admin/universities/domains": {
    title: "Authorized Campus Domains | Varsity Chaka Admin",
    render: () => renderAdminUniversitiesPage("domains"),
    adminProtected: true,
    init: () => {
      initAdminUniversitiesEvents("domains");
    },
  },
  "admin/universities/campuses": {
    title: "Campus Locations | Varsity Chaka Admin",
    render: () => renderAdminUniversitiesPage("campuses"),
    adminProtected: true,
    init: () => {
      initAdminUniversitiesEvents("campuses");
    },
  },
  "admin/universities/status": {
    title: "University Tenant Status | Varsity Chaka Admin",
    render: () => renderAdminUniversitiesPage("status"),
    adminProtected: true,
    init: () => {
      initAdminUniversitiesEvents("status");
    },
  },

  // 4. Verification Center
  "admin/verification": {
    title: "Verification Center | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("overview");
    },
  },
  "admin/verification/pending": {
    title: "Pending Verifications | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("pending"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("pending");
    },
  },
  "admin/verification/students": {
    title: "Student ID Verification | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("students"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("students");
    },
  },
  "admin/verification/riders": {
    title: "Rider Verification Queue | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("riders"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("riders");
    },
  },
  "admin/verification/history": {
    title: "Verification History | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("history"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("history");
    },
  },
  "admin/verification/rejected": {
    title: "Rejected Verifications | Varsity Chaka Admin",
    render: () => renderAdminVerificationPage("rejected"),
    adminProtected: true,
    init: () => {
      initAdminVerificationEvents("rejected");
    },
  },

  // 5. Rider Management
  "admin/riders": {
    title: "All Campus Riders | Varsity Chaka Admin",
    render: () => renderAdminRidersPage("all"),
    adminProtected: true,
    init: () => {
      initAdminRidersEvents("all");
    },
  },
  "admin/riders/active": {
    title: "Active Riders | Varsity Chaka Admin",
    render: () => renderAdminRidersPage("active"),
    adminProtected: true,
    init: () => {
      initAdminRidersEvents("active");
    },
  },
  "admin/riders/pending": {
    title: "Pending Rider Approvals | Varsity Chaka Admin",
    render: () => renderAdminRidersPage("pending"),
    adminProtected: true,
    init: () => {
      initAdminRidersEvents("pending");
    },
  },
  "admin/riders/suspended": {
    title: "Suspended Riders | Varsity Chaka Admin",
    render: () => renderAdminRidersPage("suspended"),
    adminProtected: true,
    init: () => {
      initAdminRidersEvents("suspended");
    },
  },
  "admin/riders/performance": {
    title: "Rider Performance | Varsity Chaka Admin",
    render: () => renderAdminRidersPage("performance"),
    adminProtected: true,
    init: () => {
      initAdminRidersEvents("performance");
    },
  },

  // 6. Passenger Management
  "admin/passengers": {
    title: "All Passengers | Varsity Chaka Admin",
    render: () => renderAdminPassengersPage("all"),
    adminProtected: true,
    init: () => {
      initAdminPassengersEvents("all");
    },
  },
  "admin/passengers/active": {
    title: "Active Passengers | Varsity Chaka Admin",
    render: () => renderAdminPassengersPage("active"),
    adminProtected: true,
    init: () => {
      initAdminPassengersEvents("active");
    },
  },
  "admin/passengers/new": {
    title: "New Passenger Registrations | Varsity Chaka Admin",
    render: () => renderAdminPassengersPage("new"),
    adminProtected: true,
    init: () => {
      initAdminPassengersEvents("new");
    },
  },
  "admin/passengers/suspended": {
    title: "Suspended Passengers | Varsity Chaka Admin",
    render: () => renderAdminPassengersPage("suspended"),
    adminProtected: true,
    init: () => {
      initAdminPassengersEvents("suspended");
    },
  },
  "admin/passengers/activity": {
    title: "Passenger Commuter Activity | Varsity Chaka Admin",
    render: () => renderAdminPassengersPage("activity"),
    adminProtected: true,
    init: () => {
      initAdminPassengersEvents("activity");
    },
  },

  // 7. Ride Management
  "admin/rides": {
    title: "All Campus Rides | Varsity Chaka Admin",
    render: () => renderAdminRidesPage("all"),
    adminProtected: true,
    init: () => {
      initAdminRidesEvents();
    },
  },
  "admin/rides/active": {
    title: "Active Rides | Varsity Chaka Admin",
    render: () => renderAdminRidesPage("active"),
    adminProtected: true,
    init: () => {
      initAdminRidesEvents();
    },
  },
  "admin/rides/scheduled": {
    title: "Scheduled Rides | Varsity Chaka Admin",
    render: () => renderAdminRidesPage("scheduled"),
    adminProtected: true,
    init: () => {
      initAdminRidesEvents();
    },
  },
  "admin/rides/completed": {
    title: "Completed Rides | Varsity Chaka Admin",
    render: () => renderAdminRidesPage("completed"),
    adminProtected: true,
    init: () => {
      initAdminRidesEvents();
    },
  },
  "admin/rides/cancelled": {
    title: "Cancelled Rides | Varsity Chaka Admin",
    render: () => renderAdminRidesPage("cancelled"),
    adminProtected: true,
    init: () => {
      initAdminRidesEvents();
    },
  },
  "admin/rides/history": {
    title: "Ride History | Varsity Chaka Admin",
    render: () => renderAdminRidesPage("history"),
    adminProtected: true,
    init: () => {
      initAdminRidesEvents();
    },
  },

  // 8. Ride Matching
  "admin/matching": {
    title: "Matching Engine Overview | Varsity Chaka Admin",
    render: () => renderAdminMatchingPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminMatchingEvents();
    },
  },
  "admin/matching/active": {
    title: "Active Corridor Matches | Varsity Chaka Admin",
    render: () => renderAdminMatchingPage("active"),
    adminProtected: true,
    init: () => {
      initAdminMatchingEvents();
    },
  },
  "admin/matching/pending": {
    title: "Pending Match Requests | Varsity Chaka Admin",
    render: () => renderAdminMatchingPage("pending"),
    adminProtected: true,
    init: () => {
      initAdminMatchingEvents();
    },
  },
  "admin/matching/history": {
    title: "Match History | Varsity Chaka Admin",
    render: () => renderAdminMatchingPage("history"),
    adminProtected: true,
    init: () => {
      initAdminMatchingEvents();
    },
  },
  "admin/matching/rules": {
    title: "Matching Rules & Algorithms | Varsity Chaka Admin",
    render: () => renderAdminMatchingPage("rules"),
    adminProtected: true,
    init: () => {
      initAdminMatchingEvents();
    },
  },

  // 9. Safety Center
  "admin/safety": {
    title: "Safety Center Overview | Varsity Chaka Admin",
    render: () => renderAdminSafetyPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminSafetyEvents();
    },
  },
  "admin/safety/reports": {
    title: "Safety Reports | Varsity Chaka Admin",
    render: () => renderAdminSafetyPage("reports"),
    adminProtected: true,
    init: () => {
      initAdminSafetyEvents();
    },
  },
  "admin/safety/reported-users": {
    title: "Reported Users | Varsity Chaka Admin",
    render: () => renderAdminSafetyPage("reported-users"),
    adminProtected: true,
    init: () => {
      initAdminSafetyEvents();
    },
  },
  "admin/safety/incidents": {
    title: "Incident Management | Varsity Chaka Admin",
    render: () => renderAdminSafetyPage("incidents"),
    adminProtected: true,
    init: () => {
      initAdminSafetyEvents();
    },
  },
  "admin/safety/emergency-contacts": {
    title: "Campus Emergency Contacts | Varsity Chaka Admin",
    render: () => renderAdminSafetyPage("emergency-contacts"),
    adminProtected: true,
    init: () => {
      initAdminSafetyEvents();
    },
  },
  "admin/safety/history": {
    title: "Safety Audit History | Varsity Chaka Admin",
    render: () => renderAdminSafetyPage("history"),
    adminProtected: true,
    init: () => {
      initAdminSafetyEvents();
    },
  },

  // 10. Support Center
  "admin/support": {
    title: "Support Center Overview | Varsity Chaka Admin",
    render: () => renderAdminSupportPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminSupportEvents();
    },
  },
  "admin/support/tickets": {
    title: "Support Tickets | Varsity Chaka Admin",
    render: () => renderAdminSupportPage("tickets"),
    adminProtected: true,
    init: () => {
      initAdminSupportEvents();
    },
  },
  "admin/support/open": {
    title: "Open Support Tickets | Varsity Chaka Admin",
    render: () => renderAdminSupportPage("open"),
    adminProtected: true,
    init: () => {
      initAdminSupportEvents();
    },
  },
  "admin/support/resolved": {
    title: "Resolved Support Tickets | Varsity Chaka Admin",
    render: () => renderAdminSupportPage("resolved"),
    adminProtected: true,
    init: () => {
      initAdminSupportEvents();
    },
  },
  "admin/support/faqs": {
    title: "FAQ Management | Varsity Chaka Admin",
    render: () => renderAdminSupportPage("faqs"),
    adminProtected: true,
    init: () => {
      initAdminSupportEvents();
    },
  },
  "admin/support/contact-requests": {
    title: "Contact Requests | Varsity Chaka Admin",
    render: () => renderAdminSupportPage("contact-requests"),
    adminProtected: true,
    init: () => {
      initAdminSupportEvents();
    },
  },

  // 11. Notification Management
  "admin/notifications": {
    title: "Notification Overview | Varsity Chaka Admin",
    render: () => renderAdminNotificationsPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/notifications/all": {
    title: "All Notifications | Varsity Chaka Admin",
    render: () => renderAdminNotificationsPage("all"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/notifications/send": {
    title: "Send Notification | Varsity Chaka Admin",
    render: () => renderAdminNotificationsPage("send"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/notifications/templates": {
    title: "Notification Templates | Varsity Chaka Admin",
    render: () => renderAdminNotificationsPage("templates"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/notifications/history": {
    title: "Notification History | Varsity Chaka Admin",
    render: () => renderAdminNotificationsPage("history"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },

  // 12. Announcement Management
  "admin/announcements": {
    title: "All Announcements | Varsity Chaka Admin",
    render: () => renderAdminAnnouncementsPage("all"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/announcements/new": {
    title: "Create Announcement | Varsity Chaka Admin",
    render: () => renderAdminAnnouncementsPage("new"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/announcements/active": {
    title: "Active Announcements | Varsity Chaka Admin",
    render: () => renderAdminAnnouncementsPage("active"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/announcements/archived": {
    title: "Archived Announcements | Varsity Chaka Admin",
    render: () => renderAdminAnnouncementsPage("archived"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },

  // 13. University Communication
  "admin/communication": {
    title: "Communication Overview | Varsity Chaka Admin",
    render: () => renderAdminCommunicationPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/communication/notices": {
    title: "University Notices | Varsity Chaka Admin",
    render: () => renderAdminCommunicationPage("notices"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/communication/announcements": {
    title: "Campus Announcements | Varsity Chaka Admin",
    render: () => renderAdminCommunicationPage("announcements"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },
  "admin/communication/history": {
    title: "Communication History | Varsity Chaka Admin",
    render: () => renderAdminCommunicationPage("history"),
    adminProtected: true,
    init: () => {
      initAdminCommunicationEvents();
    },
  },

  // 14. Payment & Fare Management
  "admin/payments": {
    title: "Financial Overview | Varsity Chaka Admin",
    render: () => renderAdminPaymentsPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminPaymentsEvents();
    },
  },
  "admin/payments/cost-sharing": {
    title: "Fare Sharing Records | Varsity Chaka Admin",
    render: () => renderAdminPaymentsPage("cost-sharing"),
    adminProtected: true,
    init: () => {
      initAdminPaymentsEvents();
    },
  },
  "admin/payments/history": {
    title: "Payment History | Varsity Chaka Admin",
    render: () => renderAdminPaymentsPage("history"),
    adminProtected: true,
    init: () => {
      initAdminPaymentsEvents();
    },
  },
  "admin/payments/pending": {
    title: "Pending Payments | Varsity Chaka Admin",
    render: () => renderAdminPaymentsPage("pending"),
    adminProtected: true,
    init: () => {
      initAdminPaymentsEvents();
    },
  },
  "admin/payments/refunds": {
    title: "Refund Management | Varsity Chaka Admin",
    render: () => renderAdminPaymentsPage("refunds"),
    adminProtected: true,
    init: () => {
      initAdminPaymentsEvents();
    },
  },
  "admin/payments/settings": {
    title: "Financial Settings | Varsity Chaka Admin",
    render: () => renderAdminPaymentsPage("settings"),
    adminProtected: true,
    init: () => {
      initAdminPaymentsEvents();
    },
  },

  // 15. Promotions & Coupons
  "admin/promotions": {
    title: "Promotion Overview | Varsity Chaka Admin",
    render: () => renderAdminPromotionsPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminPromotionsEvents();
    },
  },
  "admin/promotions/active": {
    title: "Active Promotions | Varsity Chaka Admin",
    render: () => renderAdminPromotionsPage("active"),
    adminProtected: true,
    init: () => {
      initAdminPromotionsEvents();
    },
  },
  "admin/promotions/coupons": {
    title: "Coupons | Varsity Chaka Admin",
    render: () => renderAdminPromotionsPage("coupons"),
    adminProtected: true,
    init: () => {
      initAdminPromotionsEvents();
    },
  },
  "admin/promotions/history": {
    title: "Campaign History | Varsity Chaka Admin",
    render: () => renderAdminPromotionsPage("history"),
    adminProtected: true,
    init: () => {
      initAdminPromotionsEvents();
    },
  },

  // 16. Reports & Analytics
  "admin/analytics": {
    title: "Analytics Overview | Varsity Chaka Admin",
    render: () => renderAdminAnalyticsPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminAnalyticsEvents();
    },
  },
  "admin/analytics/users": {
    title: "User Reports | Varsity Chaka Admin",
    render: () => renderAdminAnalyticsPage("users"),
    adminProtected: true,
    init: () => {
      initAdminAnalyticsEvents();
    },
  },
  "admin/analytics/rides": {
    title: "Ride Reports | Varsity Chaka Admin",
    render: () => renderAdminAnalyticsPage("rides"),
    adminProtected: true,
    init: () => {
      initAdminAnalyticsEvents();
    },
  },
  "admin/analytics/universities": {
    title: "University Reports | Varsity Chaka Admin",
    render: () => renderAdminAnalyticsPage("universities"),
    adminProtected: true,
    init: () => {
      initAdminAnalyticsEvents();
    },
  },
  "admin/analytics/verification": {
    title: "Verification Reports | Varsity Chaka Admin",
    render: () => renderAdminAnalyticsPage("verification"),
    adminProtected: true,
    init: () => {
      initAdminAnalyticsEvents();
    },
  },
  "admin/analytics/safety": {
    title: "Safety Reports | Varsity Chaka Admin",
    render: () => renderAdminAnalyticsPage("safety"),
    adminProtected: true,
    init: () => {
      initAdminAnalyticsEvents();
    },
  },

  // 17. Audit & Activity Logs
  "admin/audit-logs": {
    title: "Audit & Activity Logs | Varsity Chaka Admin",
    render: () => renderAdminAuditLogsPage("system"),
    adminProtected: true,
    init: () => {
      initAdminAuditLogsEvents();
    },
  },
  "admin/audit-logs/admins": {
    title: "Admin Activity | Varsity Chaka Admin",
    render: () => renderAdminAuditLogsPage("admins"),
    adminProtected: true,
    init: () => {
      initAdminAuditLogsEvents();
    },
  },
  "admin/audit-logs/users": {
    title: "User Activity | Varsity Chaka Admin",
    render: () => renderAdminAuditLogsPage("users"),
    adminProtected: true,
    init: () => {
      initAdminAuditLogsEvents();
    },
  },
  "admin/audit-logs/security": {
    title: "Security Events | Varsity Chaka Admin",
    render: () => renderAdminAuditLogsPage("security"),
    adminProtected: true,
    init: () => {
      initAdminAuditLogsEvents();
    },
  },
  "admin/audit-logs/system": {
    title: "System Events | Varsity Chaka Admin",
    render: () => renderAdminAuditLogsPage("system"),
    adminProtected: true,
    init: () => {
      initAdminAuditLogsEvents();
    },
  },

  // 18. Content Management
  "admin/content": {
    title: "Content Overview | Varsity Chaka Admin",
    render: () => renderAdminContentPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminContentEvents();
    },
  },
  "admin/content/home": {
    title: "Homepage Content | Varsity Chaka Admin",
    render: () => renderAdminContentPage("home"),
    adminProtected: true,
    init: () => {
      initAdminContentEvents();
    },
  },
  "admin/content/faq": {
    title: "FAQ Content | Varsity Chaka Admin",
    render: () => renderAdminContentPage("faq"),
    adminProtected: true,
    init: () => {
      initAdminContentEvents();
    },
  },
  "admin/content/safety": {
    title: "Safety Content | Varsity Chaka Admin",
    render: () => renderAdminContentPage("safety"),
    adminProtected: true,
    init: () => {
      initAdminContentEvents();
    },
  },
  "admin/content/about": {
    title: "About Content | Varsity Chaka Admin",
    render: () => renderAdminContentPage("about"),
    adminProtected: true,
    init: () => {
      initAdminContentEvents();
    },
  },

  // 19. System Settings
  "admin/settings": {
    title: "System Settings | Varsity Chaka Admin",
    render: () => renderAdminSettingsPage("general"),
    adminProtected: true,
    init: () => {
      initAdminSettingsEvents();
    },
  },
  "admin/settings/platform": {
    title: "Platform Settings | Varsity Chaka Admin",
    render: () => renderAdminSettingsPage("platform"),
    adminProtected: true,
    init: () => {
      initAdminSettingsEvents();
    },
  },
  "admin/settings/auth": {
    title: "Authentication Settings | Varsity Chaka Admin",
    render: () => renderAdminSettingsPage("auth"),
    adminProtected: true,
    init: () => {
      initAdminSettingsEvents();
    },
  },
  "admin/settings/university": {
    title: "University Settings | Varsity Chaka Admin",
    render: () => renderAdminSettingsPage("university"),
    adminProtected: true,
    init: () => {
      initAdminSettingsEvents();
    },
  },
  "admin/settings/ride": {
    title: "Ride Settings | Varsity Chaka Admin",
    render: () => renderAdminSettingsPage("ride"),
    adminProtected: true,
    init: () => {
      initAdminSettingsEvents();
    },
  },
  "admin/settings/security": {
    title: "Security Settings | Varsity Chaka Admin",
    render: () => renderAdminSettingsPage("security"),
    adminProtected: true,
    init: () => {
      initAdminSettingsEvents();
    },
  },

  // 20. Administration & Access Control
  "admin/admins": {
    title: "Administrator Management | Varsity Chaka Admin",
    render: () => renderAdminAccessPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminAccessEvents();
    },
  },
  "admin/admins/all": {
    title: "All Administrators | Varsity Chaka Admin",
    render: () => renderAdminAccessPage("all"),
    adminProtected: true,
    init: () => {
      initAdminAccessEvents();
    },
  },
  "admin/admins/roles": {
    title: "Roles & Permissions | Varsity Chaka Admin",
    render: () => renderAdminAccessPage("roles"),
    adminProtected: true,
    init: () => {
      initAdminAccessEvents();
    },
  },
  "admin/admins/activity": {
    title: "Admin Activity | Varsity Chaka Admin",
    render: () => renderAdminAccessPage("activity"),
    adminProtected: true,
    init: () => {
      initAdminAccessEvents();
    },
  },
  "admin/admins/access": {
    title: "Access History | Varsity Chaka Admin",
    render: () => renderAdminAccessPage("access"),
    adminProtected: true,
    init: () => {
      initAdminAccessEvents();
    },
  },

  // 21. System Health
  "admin/health": {
    title: "System Overview | Varsity Chaka Admin",
    render: () => renderAdminHealthPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminHealthEvents();
    },
  },
  "admin/health/api": {
    title: "API Health | Varsity Chaka Admin",
    render: () => renderAdminHealthPage("api"),
    adminProtected: true,
    init: () => {
      initAdminHealthEvents();
    },
  },
  "admin/health/db": {
    title: "Database Status | Varsity Chaka Admin",
    render: () => renderAdminHealthPage("db"),
    adminProtected: true,
    init: () => {
      initAdminHealthEvents();
    },
  },
  "admin/health/integrations": {
    title: "Integration Status | Varsity Chaka Admin",
    render: () => renderAdminHealthPage("integrations"),
    adminProtected: true,
    init: () => {
      initAdminHealthEvents();
    },
  },
  "admin/health/errors": {
    title: "Error Monitoring | Varsity Chaka Admin",
    render: () => renderAdminHealthPage("errors"),
    adminProtected: true,
    init: () => {
      initAdminHealthEvents();
    },
  },

  // 22. Platform Configuration
  "admin/configuration": {
    title: "Platform Configuration | Varsity Chaka Admin",
    render: () => renderAdminConfigPage("overview"),
    adminProtected: true,
    init: () => {
      initAdminConfigEvents();
    },
  },
  "admin/configuration/features": {
    title: "Feature Controls | Varsity Chaka Admin",
    render: () => renderAdminConfigPage("features"),
    adminProtected: true,
    init: () => {
      initAdminConfigEvents();
    },
  },
  "admin/configuration/launch": {
    title: "Launch Configuration | Varsity Chaka Admin",
    render: () => renderAdminConfigPage("launch"),
    adminProtected: true,
    init: () => {
      initAdminConfigEvents();
    },
  },
  "admin/configuration/env": {
    title: "Environment Overview | Varsity Chaka Admin",
    render: () => renderAdminConfigPage("env"),
    adminProtected: true,
    init: () => {
      initAdminConfigEvents();
    },
  },
  "admin/configuration/maintenance": {
    title: "Maintenance Mode | Varsity Chaka Admin",
    render: () => renderAdminConfigPage("maintenance"),
    adminProtected: true,
    init: () => {
      initAdminConfigEvents();
    },
  },

  // =========================================================================
  // UNIVERSITY ADMIN PORTAL ROUTES (16 Navigation Groups - 100% Scoped)
  // =========================================================================
  "uni-admin": {
    title: "University Command Center | Varsity Chaka",
    render: renderUniAdminDashboardPage,
    uniAdminProtected: true,
    init: () => initUniAdminDashboardEvents(),
  },
  "uni-admin/dashboard": {
    title: "University Overview | University Command Center",
    render: renderUniAdminDashboardPage,
    uniAdminProtected: true,
    init: () => initUniAdminDashboardEvents(),
  },
  "uni-admin/analytics": {
    title: "University Analytics | University Command Center",
    render: renderUniAdminDashboardPage,
    uniAdminProtected: true,
    init: () => initUniAdminDashboardEvents(),
  },
  "uni-admin/operations": {
    title: "Operational Summary | University Command Center",
    render: renderUniAdminDashboardPage,
    uniAdminProtected: true,
    init: () => initUniAdminDashboardEvents(),
  },
  "uni-admin/users": {
    title: "User Directory | University Admin",
    render: renderUniAdminUsersPage,
    uniAdminProtected: true,
    init: () => initUniAdminUsersEvents(),
  },
  "uni-admin/users/add": {
    title: "Add User | University Admin",
    render: renderUniAdminUsersPage,
    uniAdminProtected: true,
    init: () => initUniAdminUsersEvents(),
  },
  "uni-admin/users/students": {
    title: "Students & Passengers | University Admin",
    render: renderUniAdminStudentsPage,
    uniAdminProtected: true,
    init: () => initUniAdminStudentsEvents(),
  },
  "uni-admin/users/details": {
    title: "User Details | University Admin",
    render: renderUniAdminUsersPage,
    uniAdminProtected: true,
    init: () => initUniAdminUsersEvents(),
  },
  "uni-admin/users/suspended": {
    title: "Suspended Users | University Admin",
    render: renderUniAdminUsersPage,
    uniAdminProtected: true,
    init: () => initUniAdminUsersEvents(),
  },
  "uni-admin/users/activity": {
    title: "User Activity | University Admin",
    render: renderUniAdminUsersPage,
    uniAdminProtected: true,
    init: () => initUniAdminUsersEvents(),
  },
  "uni-admin/users/verification": {
    title: "User Verification Status | University Admin",
    render: renderUniAdminVerificationPage,
    uniAdminProtected: true,
    init: () => initUniAdminVerificationEvents(),
  },
  "uni-admin/students": {
    title: "Student Management | University Admin",
    render: renderUniAdminStudentsPage,
    uniAdminProtected: true,
    init: () => initUniAdminStudentsEvents(),
  },
  "uni-admin/students/registered": {
    title: "Registered Students | University Admin",
    render: renderUniAdminStudentsPage,
    uniAdminProtected: true,
    init: () => initUniAdminStudentsEvents(),
  },
  "uni-admin/students/verified": {
    title: "Verified Students | University Admin",
    render: renderUniAdminStudentsPage,
    uniAdminProtected: true,
    init: () => initUniAdminStudentsEvents(),
  },
  "uni-admin/students/pending": {
    title: "Pending Students | University Admin",
    render: renderUniAdminStudentsPage,
    uniAdminProtected: true,
    init: () => initUniAdminStudentsEvents(),
  },
  "uni-admin/students/id-verification": {
    title: "Student ID Verification | University Admin",
    render: renderUniAdminVerificationPage,
    uniAdminProtected: true,
    init: () => initUniAdminVerificationEvents(),
  },
  "uni-admin/students/details": {
    title: "Student Details | University Admin",
    render: renderUniAdminStudentsPage,
    uniAdminProtected: true,
    init: () => initUniAdminStudentsEvents(),
  },
  "uni-admin/students/activity": {
    title: "Student Activity | University Admin",
    render: renderUniAdminStudentsPage,
    uniAdminProtected: true,
    init: () => initUniAdminStudentsEvents(),
  },
  "uni-admin/students/complaints": {
    title: "Student Complaints | University Admin",
    render: renderUniAdminSafetyPage,
    uniAdminProtected: true,
    init: () => initUniAdminSafetyEvents(),
  },
  "uni-admin/riders": {
    title: "Rider Management | University Admin",
    render: renderUniAdminRidersPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidersEvents(),
  },
  "uni-admin/riders/add": {
    title: "Add Rider | University Admin",
    render: renderUniAdminRidersPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidersEvents(),
  },
  "uni-admin/riders/applications": {
    title: "Rider Applications | University Admin",
    render: renderUniAdminRidersPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidersEvents(),
  },
  "uni-admin/riders/verified": {
    title: "Verified Riders | University Admin",
    render: renderUniAdminRidersPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidersEvents(),
  },
  "uni-admin/riders/pending": {
    title: "Pending Rider Verification | University Admin",
    render: renderUniAdminRidersPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidersEvents(),
  },
  "uni-admin/riders/details": {
    title: "Rider Details | University Admin",
    render: renderUniAdminRidersPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidersEvents(),
  },
  "uni-admin/riders/license": {
    title: "Rider License Verification | University Admin",
    render: renderUniAdminVerificationPage,
    uniAdminProtected: true,
    init: () => initUniAdminVerificationEvents(),
  },
  "uni-admin/riders/motorcycles": {
    title: "Motorcycle Management | University Admin",
    render: renderUniAdminRidersPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidersEvents(),
  },
  "uni-admin/riders/suspended": {
    title: "Suspended Riders | University Admin",
    render: renderUniAdminRidersPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidersEvents(),
  },
  "uni-admin/riders/activity": {
    title: "Rider Activity | University Admin",
    render: renderUniAdminRidersPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidersEvents(),
  },
  "uni-admin/passengers": {
    title: "Passenger Management | University Admin",
    render: renderUniAdminPassengersPage,
    uniAdminProtected: true,
    init: () => initUniAdminPassengersEvents(),
  },
  "uni-admin/passengers/directory": {
    title: "Passenger Directory | University Admin",
    render: renderUniAdminPassengersPage,
    uniAdminProtected: true,
    init: () => initUniAdminPassengersEvents(),
  },
  "uni-admin/passengers/details": {
    title: "Passenger Details | University Admin",
    render: renderUniAdminPassengersPage,
    uniAdminProtected: true,
    init: () => initUniAdminPassengersEvents(),
  },
  "uni-admin/passengers/rides": {
    title: "Passenger Ride History | University Admin",
    render: renderUniAdminPassengersPage,
    uniAdminProtected: true,
    init: () => initUniAdminPassengersEvents(),
  },
  "uni-admin/passengers/activity": {
    title: "Passenger Activity | University Admin",
    render: renderUniAdminPassengersPage,
    uniAdminProtected: true,
    init: () => initUniAdminPassengersEvents(),
  },
  "uni-admin/passengers/complaints": {
    title: "Passenger Complaints | University Admin",
    render: renderUniAdminSafetyPage,
    uniAdminProtected: true,
    init: () => initUniAdminSafetyEvents(),
  },
  "uni-admin/rides": {
    title: "Campus Rides | University Admin",
    render: renderUniAdminRidesPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidesEvents(),
  },
  "uni-admin/rides/live": {
    title: "Live Campus Rides | University Admin",
    render: renderUniAdminRidesPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidesEvents(),
  },
  "uni-admin/rides/upcoming": {
    title: "Upcoming Campus Rides | University Admin",
    render: renderUniAdminRidesPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidesEvents(),
  },
  "uni-admin/rides/completed": {
    title: "Completed Rides | University Admin",
    render: renderUniAdminRidesPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidesEvents(),
  },
  "uni-admin/rides/cancelled": {
    title: "Cancelled Rides | University Admin",
    render: renderUniAdminRidesPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidesEvents(),
  },
  "uni-admin/rides/details": {
    title: "Ride Details | University Admin",
    render: renderUniAdminRidesPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidesEvents(),
  },
  "uni-admin/rides/corridors": {
    title: "Campus Corridors | University Admin",
    render: renderUniAdminCampusPage,
    uniAdminProtected: true,
    init: () => initUniAdminCampusEvents(),
  },
  "uni-admin/matching": {
    title: "Ride Matching | University Admin",
    render: renderUniAdminRidesPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidesEvents(),
  },
  "uni-admin/matching/corridors": {
    title: "Matching Corridors | University Admin",
    render: renderUniAdminCampusPage,
    uniAdminProtected: true,
    init: () => initUniAdminCampusEvents(),
  },
  "uni-admin/matching/routes": {
    title: "Corridor Routes | University Admin",
    render: renderUniAdminCampusPage,
    uniAdminProtected: true,
    init: () => initUniAdminCampusEvents(),
  },
  "uni-admin/matching/efficiency": {
    title: "Matching Efficiency | University Admin",
    render: renderUniAdminRidesPage,
    uniAdminProtected: true,
    init: () => initUniAdminRidesEvents(),
  },
  "uni-admin/campus": {
    title: "Campus Overview | University Admin",
    render: renderUniAdminCampusPage,
    uniAdminProtected: true,
    init: () => initUniAdminCampusEvents(),
  },
  "uni-admin/campus/buildings": {
    title: "Campus Buildings | University Admin",
    render: renderUniAdminCampusPage,
    uniAdminProtected: true,
    init: () => initUniAdminCampusEvents(),
  },
  "uni-admin/campus/gates": {
    title: "Security Gates | University Admin",
    render: renderUniAdminCampusPage,
    uniAdminProtected: true,
    init: () => initUniAdminCampusEvents(),
  },
  "uni-admin/campus/pickup-points": {
    title: "Designated Pickup Points | University Admin",
    render: renderUniAdminCampusPage,
    uniAdminProtected: true,
    init: () => initUniAdminCampusEvents(),
  },
  "uni-admin/campus/parking": {
    title: "Motorcycle Parking | University Admin",
    render: renderUniAdminCampusPage,
    uniAdminProtected: true,
    init: () => initUniAdminCampusEvents(),
  },
  "uni-admin/campus/status": {
    title: "Campus Operational Status | University Admin",
    render: renderUniAdminCampusPage,
    uniAdminProtected: true,
    init: () => initUniAdminCampusEvents(),
  },
  "uni-admin/verification": {
    title: "Verification Center | University Admin",
    render: renderUniAdminVerificationPage,
    uniAdminProtected: true,
    init: () => initUniAdminVerificationEvents(),
  },
  "uni-admin/verification/students": {
    title: "Student Verification | University Admin",
    render: renderUniAdminVerificationPage,
    uniAdminProtected: true,
    init: () => initUniAdminVerificationEvents(),
  },
  "uni-admin/verification/riders": {
    title: "Rider Verification | University Admin",
    render: renderUniAdminVerificationPage,
    uniAdminProtected: true,
    init: () => initUniAdminVerificationEvents(),
  },
  "uni-admin/verification/licenses": {
    title: "License Verification | University Admin",
    render: renderUniAdminVerificationPage,
    uniAdminProtected: true,
    init: () => initUniAdminVerificationEvents(),
  },
  "uni-admin/verification/motorcycles": {
    title: "Motorcycle Verification | University Admin",
    render: renderUniAdminVerificationPage,
    uniAdminProtected: true,
    init: () => initUniAdminVerificationEvents(),
  },
  "uni-admin/safety": {
    title: "Trust & Safety | University Admin",
    render: renderUniAdminSafetyPage,
    uniAdminProtected: true,
    init: () => initUniAdminSafetyEvents(),
  },
  "uni-admin/safety/incidents": {
    title: "Safety Incidents | University Admin",
    render: renderUniAdminSafetyPage,
    uniAdminProtected: true,
    init: () => initUniAdminSafetyEvents(),
  },
  "uni-admin/safety/sos-alerts": {
    title: "SOS Alerts | University Admin",
    render: renderUniAdminSafetyPage,
    uniAdminProtected: true,
    init: () => initUniAdminSafetyEvents(),
  },
  "uni-admin/safety/disputes": {
    title: "Safety Disputes | University Admin",
    render: renderUniAdminSafetyPage,
    uniAdminProtected: true,
    init: () => initUniAdminSafetyEvents(),
  },
  "uni-admin/safety/guidelines": {
    title: "Safety Guidelines | University Admin",
    render: renderUniAdminSafetyPage,
    uniAdminProtected: true,
    init: () => initUniAdminSafetyEvents(),
  },
  "uni-admin/communication": {
    title: "Communication Center | University Admin",
    render: renderUniAdminCommunicationPage,
    uniAdminProtected: true,
    init: () => initUniAdminCommunicationEvents(),
  },
  "uni-admin/communication/announcements": {
    title: "Campus Announcements | University Admin",
    render: renderUniAdminCommunicationPage,
    uniAdminProtected: true,
    init: () => initUniAdminCommunicationEvents(),
  },
  "uni-admin/communication/notifications": {
    title: "Notifications | University Admin",
    render: renderUniAdminCommunicationPage,
    uniAdminProtected: true,
    init: () => initUniAdminCommunicationEvents(),
  },
  "uni-admin/communication/emergency": {
    title: "Emergency Broadcasts | University Admin",
    render: renderUniAdminCommunicationPage,
    uniAdminProtected: true,
    init: () => initUniAdminCommunicationEvents(),
  },
  "uni-admin/finance": {
    title: "Payments & Fare Sharing | University Admin",
    render: renderUniAdminFinancePage,
    uniAdminProtected: true,
    init: () => initUniAdminFinanceEvents(),
  },
  "uni-admin/finance/transactions": {
    title: "Transactions | University Admin",
    render: renderUniAdminFinancePage,
    uniAdminProtected: true,
    init: () => initUniAdminFinanceEvents(),
  },
  "uni-admin/finance/contributions": {
    title: "Fuel Contributions | University Admin",
    render: renderUniAdminFinancePage,
    uniAdminProtected: true,
    init: () => initUniAdminFinanceEvents(),
  },
  "uni-admin/finance/refunds": {
    title: "Refunds | University Admin",
    render: renderUniAdminFinancePage,
    uniAdminProtected: true,
    init: () => initUniAdminFinanceEvents(),
  },
  "uni-admin/finance/reports": {
    title: "Financial Reports | University Admin",
    render: renderUniAdminFinancePage,
    uniAdminProtected: true,
    init: () => initUniAdminFinanceEvents(),
  },
  "uni-admin/reports": {
    title: "Reports & Analytics | University Admin",
    render: renderUniAdminReportsPage,
    uniAdminProtected: true,
    init: () => initUniAdminReportsEvents(),
  },
  "uni-admin/reports/students": {
    title: "Student Reports | University Admin",
    render: renderUniAdminReportsPage,
    uniAdminProtected: true,
    init: () => initUniAdminReportsEvents(),
  },
  "uni-admin/reports/riders": {
    title: "Rider Reports | University Admin",
    render: renderUniAdminReportsPage,
    uniAdminProtected: true,
    init: () => initUniAdminReportsEvents(),
  },
  "uni-admin/reports/rides": {
    title: "Ride Reports | University Admin",
    render: renderUniAdminReportsPage,
    uniAdminProtected: true,
    init: () => initUniAdminReportsEvents(),
  },
  "uni-admin/reports/safety": {
    title: "Safety Reports | University Admin",
    render: renderUniAdminReportsPage,
    uniAdminProtected: true,
    init: () => initUniAdminReportsEvents(),
  },
  "uni-admin/reports/exports": {
    title: "Data Exports | University Admin",
    render: renderUniAdminReportsPage,
    uniAdminProtected: true,
    init: () => initUniAdminReportsEvents(),
  },
  "uni-admin/governance": {
    title: "Administration & Governance | University Admin",
    render: renderUniAdminGovernancePage,
    uniAdminProtected: true,
    init: () => initUniAdminGovernanceEvents(),
  },
  "uni-admin/governance/administrators": {
    title: "Campus Administrators | University Admin",
    render: renderUniAdminGovernancePage,
    uniAdminProtected: true,
    init: () => initUniAdminGovernanceEvents(),
  },
  "uni-admin/governance/roles": {
    title: "Staff Roles | University Admin",
    render: renderUniAdminGovernancePage,
    uniAdminProtected: true,
    init: () => initUniAdminGovernanceEvents(),
  },
  "uni-admin/governance/activity": {
    title: "Staff Activity | University Admin",
    render: renderUniAdminGovernancePage,
    uniAdminProtected: true,
    init: () => initUniAdminGovernanceEvents(),
  },
  "uni-admin/settings": {
    title: "University Settings | University Admin",
    render: renderUniAdminSettingsPage,
    uniAdminProtected: true,
    init: () => initUniAdminSettingsEvents(),
  },
  "uni-admin/settings/profile": {
    title: "Institutional Profile | University Admin",
    render: renderUniAdminSettingsPage,
    uniAdminProtected: true,
    init: () => initUniAdminSettingsEvents(),
  },
  "uni-admin/settings/domains": {
    title: "Email Domains | University Admin",
    render: renderUniAdminSettingsPage,
    uniAdminProtected: true,
    init: () => initUniAdminSettingsEvents(),
  },
  "uni-admin/settings/operating-hours": {
    title: "Operating Hours | University Admin",
    render: renderUniAdminSettingsPage,
    uniAdminProtected: true,
    init: () => initUniAdminSettingsEvents(),
  },
  "uni-admin/settings/safety-rules": {
    title: "Safety Rules | University Admin",
    render: renderUniAdminSettingsPage,
    uniAdminProtected: true,
    init: () => initUniAdminSettingsEvents(),
  },
  "uni-admin/account": {
    title: "Administrator Profile | University Admin",
    render: renderUniAdminAccountPage,
    uniAdminProtected: true,
    init: () => initUniAdminAccountEvents(),
  },
  "uni-admin/account/security": {
    title: "Security & Password | University Admin",
    render: renderUniAdminAccountPage,
    uniAdminProtected: true,
    init: () => initUniAdminAccountEvents(),
  },
  "uni-admin/account/sessions": {
    title: "Active Sessions | University Admin",
    render: renderUniAdminAccountPage,
    uniAdminProtected: true,
    init: () => initUniAdminAccountEvents(),
  },
  "uni-admin/account/support": {
    title: "Help & Support Desk | University Admin",
    render: renderUniAdminAccountPage,
    uniAdminProtected: true,
    init: () => initUniAdminAccountEvents(),
  },
};

export function getActiveRouteKey() {
  let hash = window.location.hash.replace(/^#\/?/, "").split("?")[0].trim();
  if (!hash) {
    const rawPath = window.location.pathname.replace(/^\//, "").split("?")[0].trim();
    if (rawPath) {
      hash = rawPath;
    }
  }

  // Strip trailing slashes
  hash = hash.replace(/\/+$/, "");

  // Normalize single 'admin' or 'admin/' to 'admin/dashboard'
  if (hash === "admin") {
    return "admin/dashboard";
  }
  if (hash === "uni-admin") {
    return "uni-admin/dashboard";
  }

  if (hash in routes) {
    return hash;
  }
  if (hash.startsWith("uni-admin/")) {
    return "uni-admin/dashboard";
  }
  if (hash.startsWith("admin/")) {
    return "admin/dashboard";
  }
  if (hash.startsWith("rides/")) {
    return "rides/details";
  }
  const firstPart = hash.split("/")[0];
  return firstPart in routes ? firstPart : "home";
}

let previousActiveRouteKey = null;

export function navigateTo(routeKey) {
  window.location.hash = routeKey === "home" ? "#/" : `#/${routeKey}`;
}

export function renderApp() {
  const app = document.getElementById("app");
  if (!app) return;

  const activeKey = getActiveRouteKey();
  const route = routes[activeKey] || routes.home;

  // Cleanup previously mounted route before swapping views
  if (previousActiveRouteKey && previousActiveRouteKey !== activeKey) {
    const prevRoute = routes[previousActiveRouteKey];
    if (prevRoute && typeof prevRoute.destroy === "function") {
      try {
        prevRoute.destroy();
      } catch (err) {
        console.warn(`Error destroying route ${previousActiveRouteKey}:`, err);
      }
    }
  }
  previousActiveRouteKey = activeKey;

  // Safe redirect for previous separate admin login route
  if (activeKey === "admin/login" || activeKey === "uni-admin/login") {
    window.location.hash = "#/login?admin=1";
    return;
  }

  // Synchronize hash URL if user navigated directly via pathname (e.g., /admin/dashboard or /uni-admin/dashboard)
  if (!window.location.hash && (activeKey === "admin" || activeKey.startsWith("admin/") || activeKey === "uni-admin" || activeKey.startsWith("uni-admin/"))) {
    window.location.hash = `#/${activeKey}`;
    return;
  }

  // 1. Multi-Tenant Role Isolation & Route Guards
  const currentUser = getUser();
  const isUniAdminRole = currentUser && currentUser.role === "university_admin";

  // University Admin attempting to enter Super Admin routes -> redirect to University Admin portal
  if ((activeKey === "admin" || activeKey.startsWith("admin/")) && isUniAdminRole) {
    window.location.hash = "#/uni-admin/dashboard";
    return;
  }

  // Admin Route Protection Check
  if (route.adminProtected && !isAdmin()) {
    window.location.hash = "#/login?admin=1";
    return;
  }

  // University Admin Route Protection Check
  if (route.uniAdminProtected && !isAdmin()) {
    window.location.hash = "#/login?admin=1";
    return;
  }

  // 2. Student Protected Route Check
  if (route.protected && !isAuthenticated()) {
    window.location.hash = "#/login";
    return;
  }

  // 3. Strict Role Separation: Passenger-Only and Rider-Only Route Protection
  const passengerOnlyPages = [
    "find-ride",
    "my-bookings",
    "upcoming-rides",
    "saved-routes",
    "my-contributions",
    "trip-expenses",
    "become-a-rider",
    "become-rider",
  ];

  if (passengerOnlyPages.includes(activeKey)) {
    if (isAuthenticated()) {
      const currentUser = getUser();
      const isAdminUser = currentUser && ["admin", "superadmin", "super_admin"].includes(currentUser.role);
      if (currentUser && currentUser.is_rider && !isAdminUser) {
        // A rider account has no access to passenger journeys/booking portal
        window.location.hash = "#/dashboard";
        return;
      }
    }
  }

  const riderOnlyPages = [
    "offer-ride",
    "my-motorcycles",
    "motorcycles",
    "passenger-requests",
    "my-offered-rides",
    "booking-requests",
    "upcoming-trips",
    "active-trips",
    "trip-history",
    "vehicle-documents",
    "rider-verification",
    "rider-messages",
    "fuel-contributions",
    "payment-collected",
    "rider-expenses",
    "rider-reviews",
    "rider-safety",
    "rider-emergency-contacts",
    "rider-report-incident",
    "rider-help-faqs",
    "rider-contact-support",
  ];

  if (riderOnlyPages.includes(activeKey)) {
    if (!isAuthenticated()) {
      window.location.hash = "#/login";
      return;
    }
    const currentUser = getUser();
    const isAdminUser = currentUser && ["admin", "superadmin", "super_admin"].includes(currentUser.role);
    if (!isAdminUser) {
      if (!currentUser || !currentUser.is_rider) {
        // A passenger account has no access to rider interface
        window.location.hash = "#/dashboard";
        return;
      }
      const allowedUnapprovedRiderPages = [
        "rider-verification",
        "vehicle-documents",
        "become-rider",
        "become-a-rider",
        "rider-safety",
        "rider-report-incident",
        "rider-help-faqs",
        "rider-contact-support",
      ];
      if (!isApprovedRider(currentUser) && !allowedUnapprovedRiderPages.includes(activeKey)) {
        window.location.hash = "#/dashboard";
        return;
      }
    }
  }

  const titleKey = `title_${activeKey.replace(/[\/-]/g, "_")}`;
  const translatedTitle = t(titleKey);
  document.title = (translatedTitle && translatedTitle !== titleKey) ? translatedTitle : route.title;

  // Toggle admin & auth viewport-scroll lock classes
  const isAdminView = activeKey === "admin" || activeKey.startsWith("admin/");
  const isUniAdminView = activeKey === "uni-admin" || activeKey.startsWith("uni-admin/");
  const isAuthView = activeKey === "login" || activeKey === "register" || activeKey === "forgot-password" || activeKey === "reset-password";
  document.body.classList.toggle("admin-body", isAdminView || isUniAdminView);
  document.body.classList.toggle("auth-body", isAuthView);

  // 3. Render Standalone (split-screen auth) or Admin Layout views directly without student navbar/footer
  if (route.standalone || isAdminView || isUniAdminView) {
    app.innerHTML = route.render();
    if (typeof route.init === "function") {
      route.init();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  // 4. Render Authenticated Student/User Application Shell
  // When user is logged in and navigates to an authenticated student app page:
  const studentAppPages = [
    "dashboard",
    "profile",
    "become-a-rider",
    "become-rider",
    "my-motorcycles",
    "motorcycles",
    "offer-ride",
    "find-ride",
    "rides/details",
    "checkout",
    "payment",
    "my-rides",
    "notifications",
    "account",
    // Advanced Passenger Portal Routes
    "live-map",
    "my-bookings",
    "upcoming-rides",
    "ride-history",
    "messages",
    "saved-routes",
    "messages-support",
    "my-contributions",
    "trip-expenses",
    "my-reviews",
    "safety-center",
    "emergency-contacts",
    "report-incident",
    "student-verification",
    "help-faqs",
    "contact-support",
    // Advanced Rider Portal Routes
    "passenger-requests",
    "my-offered-rides",
    "booking-requests",
    "upcoming-trips",
    "active-trips",
    "trip-history",
    "vehicle-documents",
    "rider-verification",
    "rider-messages",
    "fuel-contributions",
    "payment-collected",
    "rider-expenses",
    "rider-reviews",
    "rider-safety",
    "rider-emergency-contacts",
    "rider-report-incident",
    "rider-help-faqs",
    "rider-contact-support",
  ];

  if (isAuthenticated() && !isAdmin() && studentAppPages.includes(activeKey)) {
    const pageTitle = (translatedTitle && translatedTitle !== titleKey) ? translatedTitle : (route.title.split("|")[0].trim());
    app.innerHTML = renderUserLayout(activeKey, route.render(), pageTitle);

    // Initialize student sidebar and top header events
    initUserLayoutEvents();

    if (typeof route.init === "function") {
      route.init();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  // 5. Render Public Views (Home, About, Safety, Universities, FAQ, Contact, Public Find Ride)
  app.innerHTML = `
    ${renderNavbar(activeKey)}
    <main id="main-content">
      ${route.render()}
    </main>
    ${renderFooter()}
    ${renderPhase2Modal()}
    <button id="back-to-top-btn" class="back-to-top-btn" aria-label="Back to Top" title="Back to Top">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="18 15 12 9 6 15"></polyline>
      </svg>
    </button>
  `;

  // Initialize interactive components
  initNavbarEvents();
  initPhase2ModalEvents();
  initBackToTopButton();

  if (typeof route.init === "function") {
    route.init();
  }

  // Scroll handling: check for element anchor in hash, else scroll to top
  const anchorParts = window.location.hash.split("#");
  if (anchorParts.length > 2) {
    const el = document.getElementById(anchorParts[2]);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

function initBackToTopButton() {
  const btn = document.getElementById("back-to-top-btn");
  if (!btn) return;

  const handleScroll = () => {
    if (window.scrollY > 280) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  };

  if (window._bttScrollHandler) {
    window.removeEventListener("scroll", window._bttScrollHandler);
  }
  window._bttScrollHandler = handleScroll;
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

export function initRouter() {
  window.addEventListener("hashchange", renderApp);
  window.addEventListener("languageChanged", renderApp);
  window.addEventListener("appModeChanged", () => {
    // Mode switch strictly updates UI in-place while keeping current route and scroll position intact
    const activeKey = getActiveRouteKey();
    const route = routes[activeKey] || routes.home;
    const studentAppPages = [
      "dashboard",
      "profile",
      "become-a-rider",
      "become-rider",
      "my-motorcycles",
      "motorcycles",
      "offer-ride",
      "find-ride",
      "rides/details",
      "checkout",
      "payment",
      "my-rides",
      "notifications",
      "account",
      // Advanced Passenger Portal Routes
      "live-map",
      "my-bookings",
      "upcoming-rides",
      "ride-history",
      "saved-routes",
      "messages-support",
      "my-contributions",
      "trip-expenses",
      "my-reviews",
      "safety-center",
      "emergency-contacts",
      "report-incident",
      "student-verification",
      "help-faqs",
      "contact-support",
      // Advanced Rider Portal Routes
      "passenger-requests",
      "my-offered-rides",
      "booking-requests",
      "upcoming-trips",
      "active-trips",
      "trip-history",
      "vehicle-documents",
      "rider-verification",
      "rider-messages",
      "fuel-contributions",
    "payment-collected",
      "rider-expenses",
      "rider-reviews",
      "rider-safety",
      "rider-emergency-contacts",
      "rider-report-incident",
      "rider-help-faqs",
      "rider-contact-support",
    ];
    if (isAuthenticated() && !isAdmin() && studentAppPages.includes(activeKey)) {
      const app = document.getElementById("app");
      if (!app) return;
      const titleKey = `title_${activeKey.replace(/[\/-]/g, "_")}`;
      const translatedTitle = t(titleKey);
      const pageTitle = (translatedTitle && translatedTitle !== titleKey) ? translatedTitle : (route.title.split("|")[0].trim());
      const scrollPos = window.scrollY;
      if (typeof route.destroy === "function") {
        try { route.destroy(); } catch (err) {}
      }
      app.innerHTML = renderUserLayout(activeKey, route.render(), pageTitle);
      initUserLayoutEvents();
      if (typeof route.init === "function") {
        route.init();
      }
      window.scrollTo({ top: scrollPos, behavior: "instant" });
    }
  });
  renderApp();
}
