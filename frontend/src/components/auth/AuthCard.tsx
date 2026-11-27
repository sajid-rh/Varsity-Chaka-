import React, { useState, useEffect } from "react";
import {
  User,
  UserPlus,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  School,
  Check,
  AlertCircle,
  Phone,
  BookOpen,
  Camera,
  Calendar,
  HeartHandshake,
  Bike,
  Compass,
  ShieldCheck,
  FileText
} from "lucide-react";
import { setAuth, getRoleRedirectPath, setAppMode } from "../../utils/auth";
import { apiFetch } from "../../utils/api";
import { BrandLogo } from "../common/BrandLogo";

interface UniversityItem {
  id: number;
  name: string;
  slug: string;
  email_domain: string;
  logo_url?: string | null;
}

interface AuthCardProps {
  initialTab?: "login" | "signup";
  isAdminLogin?: boolean;
  onTabChange?: (tab: "login" | "signup") => void;
}

interface WizardStepMeta {
  num: number;
  label: string;
  fullTitle: string;
  riderOnly?: boolean;
}

const WIZARD_STEPS: WizardStepMeta[] = [
  { num: 1, label: "Basic", fullTitle: "Basic Information" },
  { num: 2, label: "Academic", fullTitle: "Academic Information" },
  { num: 3, label: "Security", fullTitle: "Account Security" },
  { num: 4, label: "Rider", fullTitle: "Rider Information", riderOnly: true },
  { num: 5, label: "Profile", fullTitle: "Profile Details" },
  { num: 6, label: "Review", fullTitle: "Review & Confirm" },
];

export const AuthCard: React.FC<AuthCardProps> = ({
  initialTab = "login",
  isAdminLogin: initialAdminLogin = false,
  onTabChange,
}) => {
  const [activeTab, setActiveTab] = useState<"login" | "signup">(initialTab);

  // ==========================================
  // LOGIN STATE
  // ==========================================
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  // Dynamic Student Login Role Selection (Unselected by default, explicit Passenger vs Rider)
  const [loginRole, setLoginRole] = useState<"passenger" | "rider" | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [isAdminLogin, setIsAdminLogin] = useState<boolean>(() => {
    if (initialAdminLogin) return true;
    if (typeof window !== "undefined") {
      const hash = window.location.hash || "";
      const search = window.location.search || "";
      return (
        hash.includes("admin=1") ||
        hash.includes("role=admin") ||
        hash.includes("admin/login") ||
        search.includes("admin=1") ||
        search.includes("role=admin")
      );
    }
    return false;
  });

  useEffect(() => {
    const checkAdmin = () => {
      const hash = window.location.hash || "";
      const search = window.location.search || "";
      setIsAdminLogin(
        hash.includes("admin=1") ||
        hash.includes("role=admin") ||
        hash.includes("admin/login") ||
        search.includes("admin=1") ||
        search.includes("role=admin")
      );
    };
    window.addEventListener("hashchange", checkAdmin);
    return () => window.removeEventListener("hashchange", checkAdmin);
  }, []);

  const handleRoleSelect = (role: "passenger" | "rider") => {
    if (role === "rider") {
      // Rider Registration Option: redirect directly to the exact Rider Sign Up page
      window.location.hash = "#/register";
      setActiveTab("signup");
      setRegistrationRole("rider");
      setErrorMessage(null);
      setRoleError(null);
      if (onTabChange) onTabChange("signup");
      return;
    }
    if (loginRole === role) {
      setLoginRole(null);
    } else {
      setLoginRole(role);
      setRoleError(null);
      setErrorMessage(null);
    }
  };

  // ==========================================
  // SIGN UP 6-STEP WIZARD STATE
  // ==========================================
  const [signupStep, setSignupStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);

  // Step 1: Basic Information & Role (Defaults to Rider as required)
  const [registrationRole, setRegistrationRole] = useState<"passenger" | "rider">("rider");
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");

  // Step 2: Academic Information
  const [universities, setUniversities] = useState<UniversityItem[]>([]);
  const [selectedUniId, setSelectedUniId] = useState<number | null>(null);
  const [regStudentId, setRegStudentId] = useState("");
  const [regDepartment, setRegDepartment] = useState("");
  const [regBatch, setRegBatch] = useState("");

  // Step 3: Account Security
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // Step 4: Rider Information (Riders only)
  const [regBikeModel, setRegBikeModel] = useState("");
  const [regBikePlate, setRegBikePlate] = useState("");
  const [regDrivingLicense, setRegDrivingLicense] = useState("");

  // Step 5: Profile Information (Optional)
  const [regPhone, setRegPhone] = useState("");
  const [regEmergencyName, setRegEmergencyName] = useState("");
  const [regEmergencyPhone, setRegEmergencyPhone] = useState("");
  const [profilePhotoBase64, setProfilePhotoBase64] = useState<string | null>(null);

  // Step 6: Agreements
  const [agreeSafetyCharter, setAgreeSafetyCharter] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Status & Feedback
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Fetch dynamic universities on mount
  useEffect(() => {
    let isMounted = true;
    const fetchUniversities = async () => {
      try {
        const res = await apiFetch("/api/v1/universities/");
        if (res.ok && Array.isArray(res.data) && isMounted) {
          setUniversities(res.data);
          const diu = res.data.find((u: UniversityItem) => u.slug.includes("diu") || u.id === 1);
          if (diu && !selectedUniId) {
            setSelectedUniId(diu.id);
          } else if (res.data.length > 0 && !selectedUniId) {
            setSelectedUniId(res.data[0].id);
          }
        }
      } catch (err) {
        console.error("Failed to fetch universities:", err);
      }
    };
    fetchUniversities();
    return () => {
      isMounted = false;
    };
  }, []);

  // Sync route hashes / params
  useEffect(() => {
    const handleHashSync = () => {
      const hash = window.location.hash || "";
      if (hash.includes("tab=signup") || hash.includes("#/register") || hash.includes("#/signup")) {
        setActiveTab("signup");
        setRegistrationRole("rider");
      } else if (hash.includes("#/login")) {
        setActiveTab("login");
      }
      const params = new URLSearchParams(hash.split("?")[1] || "");
      const emailParam = params.get("email") || sessionStorage.getItem("verify_email");
      if (emailParam) {
        setLoginEmail(emailParam);
        setRegEmail(emailParam);
      }
    };

    handleHashSync();
    window.addEventListener("hashchange", handleHashSync);
    return () => window.removeEventListener("hashchange", handleHashSync);
  }, []);

  // Auto-detect university domain from email
  useEffect(() => {
    if (regEmail.includes("@") && universities.length > 0) {
      const emailDomain = regEmail.split("@")[1]?.toLowerCase().trim();
      if (emailDomain) {
        const matchingUni = universities.find(
          (u) =>
            u.email_domain.toLowerCase() === emailDomain ||
            emailDomain.endsWith("." + u.email_domain.toLowerCase())
        );
        if (matchingUni && matchingUni.id !== selectedUniId) {
          setSelectedUniId(matchingUni.id);
        }
      }
    }
  }, [regEmail, universities]);

  const handleTabSwitch = (tab: "login" | "signup") => {
    setActiveTab(tab);
    setErrorMessage(null);
    setRoleError(null);
    setSuccessMessage(null);
    if (tab === "signup") {
      setRegistrationRole("rider");
      window.location.hash = "#/register";
    } else {
      window.location.hash = "#/login";
    }
    if (onTabChange) onTabChange(tab);
  };

  // Password Strength Calculation
  const calculatePasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, text: "", color: "" };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (pwd.length >= 12) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 2) return { score: 1, text: "Weak", color: "#ef4444" };
    if (score <= 4) return { score: 2, text: "Good", color: "#f59e0b" };
    return { score: 3, text: "Strong", color: "#10b981" };
  };

  const pwdStrength = calculatePasswordStrength(regPassword);
  const passwordsMatch = regPassword && regConfirmPassword && regPassword === regConfirmPassword;

  // Selected University helper
  const selectedUni = universities.find((u) => u.id === selectedUniId);
  const emailDomainMatch =
    selectedUni && regEmail.includes("@")
      ? regEmail.split("@")[1]?.toLowerCase().trim() === selectedUni.email_domain.toLowerCase().trim() ||
        regEmail.split("@")[1]?.toLowerCase().trim().endsWith("." + selectedUni.email_domain.toLowerCase().trim())
      : true;

  // Handle Photo File Select
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setErrorMessage("Photo size must be less than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhotoBase64(reader.result as string);
        setErrorMessage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  // Step Can-Jump Validator
  const canJumpToStep = (targetStep: number): boolean => {
    if (targetStep === signupStep) return true;
    if (targetStep === 1) return true;
    if (!regFullName.trim() || !regEmail.trim().includes("@")) return false;
    if (targetStep === 2) return true;
    if (!selectedUniId || !regDepartment.trim()) return false;
    if (targetStep === 3) return true;
    if (regPassword.length < 8 || regPassword !== regConfirmPassword) return false;
    if (targetStep === 4) return registrationRole === "rider";
    return true;
  };

  const handleStepJump = (targetStep: number) => {
    if (!canJumpToStep(targetStep)) return;
    if (targetStep === 4 && registrationRole === "passenger") {
      setSignupStep(5);
      return;
    }
    setErrorMessage(null);
    setSignupStep(targetStep as any);
  };

  // Step 1 Validation
  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!regFullName.trim() || regFullName.trim().length < 2) {
      setErrorMessage("Please enter your full official name (at least 2 characters).");
      return;
    }
    if (!regEmail.trim() || !regEmail.includes("@")) {
      setErrorMessage("Please enter a valid official university email (.edu.bd).");
      return;
    }
    setSignupStep(2);
  };

  // Step 2 Validation
  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!selectedUniId) {
      setErrorMessage("Please select your university from the list.");
      return;
    }
    if (!regDepartment.trim()) {
      setErrorMessage("Please enter your department or study program.");
      return;
    }
    setSignupStep(3);
  };

  // Step 3 Validation (Security)
  const handleStep3Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (regPassword.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMessage("Passwords do not match. Please verify both password fields.");
      return;
    }

    // Passenger registration skips Step 4 automatically!
    if (registrationRole === "passenger") {
      setSignupStep(5);
    } else {
      setSignupStep(4);
    }
  };

  // Step 4 Validation (Rider Info)
  const handleStep4Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSignupStep(5);
  };

  // Step 5 Validation (Profile)
  const handleStep5Next = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setSignupStep(6);
  };

  // Final Signup Submit (Step 6)
  const handleFinalSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!agreeSafetyCharter) {
      setErrorMessage("You must accept the University Ride-Sharing Safety Charter.");
      return;
    }
    if (!agreeTerms) {
      setErrorMessage("You must agree to the Terms of Service and Privacy Policy.");
      return;
    }
    if (!selectedUniId) {
      setErrorMessage("University selection is missing. Please review Step 2.");
      return;
    }

    setIsLoading(true);

    try {
      const payload: any = {
        full_name: regFullName.trim(),
        email: regEmail.trim().toLowerCase(),
        university_id: selectedUniId,
        student_id: regStudentId.trim() || undefined,
        password: regPassword,
        phone: regPhone.trim() || undefined,
        department: regDepartment.trim() || undefined,
        batch: regBatch.trim() || undefined,
        emergency_contact_name: regEmergencyName.trim() || undefined,
        emergency_contact_phone: regEmergencyPhone.trim() || undefined,
        profile_photo: profilePhotoBase64 || undefined,
        is_rider: registrationRole === "rider",
        driving_license_number: registrationRole === "rider" && regDrivingLicense.trim() ? regDrivingLicense.trim() : undefined,
      };

      sessionStorage.setItem("signup_role_intent", registrationRole);
      if (registrationRole === "rider") {
        if (regDrivingLicense.trim()) {
          sessionStorage.setItem("rider_prefill_license", regDrivingLicense.trim());
        }
        if (regBikeModel.trim()) {
          sessionStorage.setItem("rider_prefill_bike_model", regBikeModel.trim());
        }
        if (regBikePlate.trim()) {
          sessionStorage.setItem("rider_prefill_bike_plate", regBikePlate.trim());
        }
      }

      const result = await apiFetch("/api/v1/auth/register", {
        method: "POST",
        skipAuthRedirect: true,
        body: JSON.stringify(payload),
      });

      if (!result.ok) {
        setErrorMessage(result.error || "Registration could not be completed. Please check your inputs.");
      } else {
        setSuccessMessage(
          "Registration successful! Please check your university inbox for your 6-digit verification code."
        );
        sessionStorage.setItem("verify_email", regEmail.trim());
        setTimeout(() => {
          window.location.hash = `#/verify-email?email=${encodeURIComponent(regEmail.trim())}`;
        }, 1600);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "A network error occurred while creating your account.");
    } finally {
      setIsLoading(false);
    }
  };

  // Login Submit Handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setRoleError(null);

    const emailOrUser = loginEmail.trim();
    if (!emailOrUser) {
      setErrorMessage("Please enter your university email or username.");
      return;
    }
    if (!loginPassword) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setIsLoading(true);

    try {
      const loginPayload: any = {
        username_or_email: emailOrUser,
        password: loginPassword,
        remember_me: rememberMe,
      };
      if (!isAdminLogin && loginRole) {
        loginPayload.role_intent = loginRole;
      }

      const result = await apiFetch("/api/v1/auth/login", {
        method: "POST",
        skipAuthRedirect: true,
        body: JSON.stringify(loginPayload),
      });

      if (!result.ok) {
        if (result.status === 400 && result.error && result.error.includes("select Passenger or Rider")) {
          setRoleError("Please select Passenger or Rider before logging in.");
          setIsLoading(false);
          return;
        }
        let msg = result.error || "Invalid university credentials. Please try again.";
        if (result.status === 400 && result.error) {
          msg = result.error;
        } else if (result.status === 401) {
          msg = "Invalid email/username or password. Please verify your credentials.";
        } else if (result.status === 403) {
          msg = "Your email address has not been verified yet. Check your inbox for the code.";
        } else if (result.isNetworkError) {
          msg = "Unable to connect to the Varsity Chaka server. Please try again.";
        }
        setErrorMessage(msg);
      } else {
        const authUser = result.data.user;

        // Commit auth session first so user profile is available in storage
        setAuth(result.data.access_token, authUser, rememberMe);

        const isAdministrativeUser =
          authUser.role === "admin" ||
          authUser.role === "super_admin" ||
          authUser.role === "university_admin" ||
          authUser.role === "enterprise_admin";

        // Unified Student Account: A student has one account that supports both Passenger and Rider modes
        if (authUser.role === "student" && !isAdminLogin) {
          if (!loginRole) {
            setRoleError("Please select Passenger or Rider before logging in.");
            setIsLoading(false);
            return;
          }
          const modeToSet = result.data?.active_mode || loginRole;
          localStorage.setItem("varsity_chaka_mode", modeToSet);
          setAppMode(modeToSet);
        } else if (isAdministrativeUser) {
          localStorage.removeItem("varsity_chaka_mode");
        }

        const targetRoute = getRoleRedirectPath(authUser);
        window.location.hash = targetRoute;
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred during login.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-card-wrapper">
      <div className="clean-login-card">
        {/* Dynamic Central Logo (Controlled by Super Admin, horizontally centered) */}
        <div className={`central-logo-box ${isAdminLogin ? "admin-logo-box" : ""}`}>
          <BrandLogo size={isAdminLogin ? "lg" : "md"} />
        </div>

        {/* Administrative Portal Badge */}
        {isAdminLogin && (
          <div
            className="admin-portal-badge"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              background: "rgba(2, 132, 199, 0.08)",
              border: "1px solid rgba(2, 132, 199, 0.2)",
              borderRadius: "8px",
              padding: "0.55rem 0.85rem",
              marginBottom: "1.1rem",
              color: "#0284c7",
              fontSize: "0.86rem",
              fontWeight: 650,
            }}
          >
            <ShieldCheck size={18} />
            <span>Administrative Portal Access</span>
          </div>
        )}

        {/* Compact Student Login Role Selection (Placed Below Logo) */}
        {activeTab === "login" && !isAdminLogin && (
          <div className="login-role-selection-section">
            <div className="login-as-label">Login as</div>
            <div className="login-role-cards-row" role="radiogroup" aria-label="Select Login Role">
              <button
                type="button"
                role="radio"
                aria-checked={loginRole === "passenger"}
                className={`compact-role-card ${loginRole === "passenger" ? "selected" : ""}`}
                onClick={() => handleRoleSelect("passenger")}
              >
                <div className="compact-role-icon-wrap">
                  <User size={20} className="compact-role-icon" aria-hidden="true" />
                </div>
                <div className="compact-role-info">
                  <span className="compact-role-title">Passenger</span>
                  <span className="compact-role-sub">Looking for ride</span>
                </div>
                <div className="compact-role-indicator" aria-hidden="true">
                  <div className={`compact-indicator-dot ${loginRole === "passenger" ? "checked" : ""}`}>
                    {loginRole === "passenger" && <Check size={11} strokeWidth={3} />}
                  </div>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={loginRole === "rider"}
                className={`compact-role-card ${loginRole === "rider" ? "selected" : ""}`}
                onClick={() => handleRoleSelect("rider")}
              >
                <div className="compact-role-icon-wrap">
                  <Bike size={21} className="compact-role-icon" aria-hidden="true" />
                </div>
                <div className="compact-role-info">
                  <span className="compact-role-title">Rider</span>
                  <span className="compact-role-sub">Offering ride</span>
                </div>
                <div className="compact-role-indicator" aria-hidden="true">
                  <div className={`compact-indicator-dot ${loginRole === "rider" ? "checked" : ""}`}>
                    {loginRole === "rider" && <Check size={11} strokeWidth={3} />}
                  </div>
                </div>
              </button>
            </div>

            {roleError && (
              <div className="compact-role-error" role="alert">
                <AlertCircle size={13} />
                <span>{roleError}</span>
              </div>
            )}
          </div>
        )}

        {/* Feedback Alert Banners */}
        {errorMessage && (
          <div className="clean-feedback-banner error" role="alert">
            <AlertCircle size={15} />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="clean-feedback-banner success" role="status">
            <Check size={15} />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ======================================================== */}
        {/* 1. LOG IN VIEW (1:1 Match with Reference Screenshot)    */}
        {/* ======================================================== */}
        {activeTab === "login" && (
          <form className="clean-auth-form clean-login-form" onSubmit={handleLoginSubmit}>
            {/* Username or Email Field */}
            <div className="clean-input-group">
              <label htmlFor="clean-email-input" className="sr-only">
                Username or Email
              </label>
              <div className="clean-pill-container">
                <Mail className="clean-leading-icon" size={18} />
                <input
                  id="clean-email-input"
                  type="text"
                  className="clean-pill-input"
                  placeholder="Username or Email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  autoComplete="username email"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="clean-input-group">
              <label htmlFor="clean-pass-input" className="sr-only">
                Password
              </label>
              <div className="clean-pill-container">
                <Lock className="clean-leading-icon" size={18} />
                <input
                  id="clean-pass-input"
                  type={showLoginPassword ? "text" : "password"}
                  className="clean-pill-input"
                  placeholder="Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="clean-trailing-action"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  aria-label={showLoginPassword ? "Hide password" : "Show password"}
                >
                  {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Utility Row: Remember Me & Forgot Password */}
            <div className="clean-utility-row">
              <label className="clean-checkbox-label">
                <input
                  type="checkbox"
                  className="clean-checkbox-native"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="clean-checkbox-box" />
                <span className="clean-checkbox-text">Remember me</span>
              </label>

              <a
                href="#/forgot-password"
                className="clean-forgot-link"
                onClick={(e) => {
                  e.preventDefault();
                  window.location.hash = "#/forgot-password";
                }}
              >
                Forgot Password?
              </a>
            </div>

            {/* Primary Blue Login Button */}
            <button
              type="submit"
              className="clean-primary-login-btn"
              disabled={isLoading}
            >
              <span>{isLoading ? "Signing In..." : "Log In"}</span>
            </button>

            {isAdminLogin ? (
              <div style={{ textAlign: "center", marginTop: "1.2rem" }}>
                <a
                  href="#/login"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.hash = "#/login";
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    fontSize: "0.85rem",
                    color: "#64748b",
                    fontWeight: 600,
                    textDecoration: "none",
                    cursor: "pointer",
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>Return to Student Login</span>
                </a>
              </div>
            ) : (
              <>
                {/* Subtle Divider with 'or' */}
                <div className="clean-divider-box">
                  <div className="clean-divider-line" />
                  <span className="clean-divider-text">or</span>
                  <div className="clean-divider-line" />
                </div>

                {/* Outlined Create New Account Button */}
                <button
                  type="button"
                  className="clean-outline-account-btn"
                  onClick={() => handleTabSwitch("signup")}
                >
                  <UserPlus size={18} className="clean-btn-icon" />
                  <span>Create New Account</span>
                </button>

                {/* Institutional Administrator Login Link */}
                <div style={{ textAlign: "center", marginTop: "1.2rem" }}>
                  <a
                    href="#/admin/login"
                    onClick={(e) => {
                      e.preventDefault();
                      window.location.hash = "#/admin/login";
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      fontSize: "0.82rem",
                      color: "#94a3b8",
                      fontWeight: 600,
                      textDecoration: "none",
                      cursor: "pointer",
                    }}
                  >
                    <ShieldCheck size={14} />
                    <span>Institutional Administrator Login &rarr;</span>
                  </a>
                </div>
              </>
            )}
          </form>
        )}

        {/* ======================================================== */}
        {/* 2. SIX-STEP SIGN UP WIZARD VIEW (Zero Scrollbar Parity)  */}
        {/* ======================================================== */}
        {activeTab === "signup" && (
          <div className="clean-wizard-container">
            {/* Six Compact Progress Indicators */}
            <div className="wizard-step-tracker" role="progressbar" aria-valuenow={signupStep} aria-valuemin={1} aria-valuemax={6}>
              <div className="wizard-step-pills-row">
                {WIZARD_STEPS.map((s) => {
                  const isCurrent = signupStep === s.num;
                  const isCompleted = signupStep > s.num;
                  const isRiderSkipped = s.riderOnly && registrationRole === "passenger";

                  return (
                    <button
                      key={s.num}
                      type="button"
                      className={`step-track-item ${isCurrent ? "active" : ""} ${isCompleted ? "completed" : ""} ${isRiderSkipped ? "skipped" : ""}`}
                      onClick={() => handleStepJump(s.num)}
                      disabled={!canJumpToStep(s.num)}
                      title={isRiderSkipped ? "Step 04 (Rider Info) is skipped for Passengers" : s.fullTitle}
                    >
                      <span className="step-track-num">{s.num < 10 ? `0${s.num}` : s.num}</span>
                      {isCurrent && <span className="step-track-name">{s.label}</span>}
                      {isCompleted && !isCurrent && <Check size={11} className="step-track-check" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ---------------------------------------------------- */}
            {/* STEP 01: BASIC INFORMATION                          */}
            {/* ---------------------------------------------------- */}
            {signupStep === 1 && (
              <form className="wizard-step-form" onSubmit={handleStep1Next}>
                <div className="wizard-step-body">
                  <div className="role-selector-container">
                    <div className="role-selector-grid">
                      <button
                        type="button"
                        className={`role-option-card ${registrationRole === "passenger" ? "selected" : ""}`}
                        onClick={() => setRegistrationRole("passenger")}
                        aria-pressed={registrationRole === "passenger"}
                      >
                        <div className="role-card-radio">
                          <span className="role-radio-circle" />
                        </div>
                        <Compass size={18} className="role-card-icon" />
                        <div className="role-card-info">
                          <span className="role-card-title">Passenger</span>
                          <span className="role-card-desc">Find rides</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        className={`role-option-card ${registrationRole === "rider" ? "selected" : ""}`}
                        onClick={() => setRegistrationRole("rider")}
                        aria-pressed={registrationRole === "rider"}
                      >
                        <div className="role-card-radio">
                          <span className="role-radio-circle" />
                        </div>
                        <Bike size={18} className="role-card-icon" />
                        <div className="role-card-info">
                          <span className="role-card-title">Rider</span>
                          <span className="role-card-desc">Offer seats</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <User className="clean-leading-icon" size={18} />
                      <input
                        type="text"
                        className="clean-pill-input"
                        placeholder="Full Name (Official ID)"
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        autoComplete="name"
                        required
                      />
                    </div>
                  </div>

                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <Mail className="clean-leading-icon" size={18} />
                      <input
                        type="email"
                        className="clean-pill-input"
                        placeholder="Official University Email (.edu.bd)"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="wizard-fixed-footer">
                  <div className="wizard-actions-row">
                    <button type="submit" className="clean-primary-login-btn">
                      <span>Continue to Academic Info</span>
                      <ArrowRight size={17} />
                    </button>
                  </div>

                  <div className="clean-switch-prompt">
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="clean-link-btn"
                      onClick={() => handleTabSwitch("login")}
                    >
                      Log In
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* ---------------------------------------------------- */}
            {/* STEP 02: ACADEMIC INFORMATION                       */}
            {/* ---------------------------------------------------- */}
            {signupStep === 2 && (
              <form className="wizard-step-form" onSubmit={handleStep2Next}>
                <div className="wizard-step-body">
                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <School className="clean-leading-icon" size={18} />
                      <select
                        className="clean-pill-input clean-select-input"
                        value={selectedUniId || ""}
                        onChange={(e) => setSelectedUniId(Number(e.target.value))}
                        required
                      >
                        <option value="" disabled>Select Your University</option>
                        {universities.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name} (@{u.email_domain})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {selectedUni && (
                    <div className={`uni-match-badge ${emailDomainMatch ? "match-ok" : "match-warn"}`}>
                      <School size={14} />
                      <span>
                        {emailDomainMatch
                          ? `Domain Matched: @${selectedUni.email_domain}`
                          : `Notice: Domain @${selectedUni.email_domain} differs from email`}
                      </span>
                    </div>
                  )}

                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <BookOpen className="clean-leading-icon" size={18} />
                      <input
                        type="text"
                        className="clean-pill-input"
                        placeholder="Department (e.g. CSE, EEE, BBA)"
                        value={regDepartment}
                        onChange={(e) => setRegDepartment(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="clean-split-row">
                    <div className="clean-input-group">
                      <div className="clean-pill-container">
                        <School className="clean-leading-icon" size={18} />
                        <input
                          type="text"
                          className="clean-pill-input"
                          placeholder="Student ID (Optional)"
                          value={regStudentId}
                          onChange={(e) => setRegStudentId(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="clean-input-group">
                      <div className="clean-pill-container">
                        <Calendar className="clean-leading-icon" size={18} />
                        <input
                          type="text"
                          className="clean-pill-input"
                          placeholder="Batch / Semester"
                          value={regBatch}
                          onChange={(e) => setRegBatch(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="wizard-fixed-footer">
                  <div className="wizard-dual-actions">
                    <button
                      type="button"
                      className="wizard-back-btn"
                      onClick={() => setSignupStep(1)}
                    >
                      <ArrowLeft size={16} />
                      <span>Back</span>
                    </button>

                    <button type="submit" className="clean-primary-login-btn wizard-next-btn">
                      <span>Continue to Security</span>
                      <ArrowRight size={17} />
                    </button>
                  </div>

                  <div className="clean-switch-prompt">
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="clean-link-btn"
                      onClick={() => handleTabSwitch("login")}
                    >
                      Log In
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* ---------------------------------------------------- */}
            {/* STEP 03: ACCOUNT SECURITY                           */}
            {/* ---------------------------------------------------- */}
            {signupStep === 3 && (
              <form className="wizard-step-form" onSubmit={handleStep3Next}>
                <div className="wizard-step-body">
                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <Lock className="clean-leading-icon" size={18} />
                      <input
                        type={showRegPassword ? "text" : "password"}
                        className="clean-pill-input"
                        placeholder="Create Password (min 8 chars)"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        className="clean-trailing-action"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        aria-label={showRegPassword ? "Hide password" : "Show password"}
                      >
                        {showRegPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <Lock className="clean-leading-icon" size={18} />
                      <input
                        type={showRegConfirmPassword ? "text" : "password"}
                        className="clean-pill-input"
                        placeholder="Confirm Password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        className="clean-trailing-action"
                        onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                        aria-label={showRegConfirmPassword ? "Hide password" : "Show password"}
                      >
                        {showRegConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  {regPassword && (
                    <div className="pwd-strength-container">
                      <div className="pwd-strength-bar">
                        <div
                          className="pwd-strength-fill"
                          style={{
                            width: `${(pwdStrength.score / 3) * 100}%`,
                            backgroundColor: pwdStrength.color,
                          }}
                        />
                      </div>
                      <div className="pwd-strength-meta">
                        <span className="pwd-strength-label" style={{ color: pwdStrength.color }}>
                          Strength: <strong>{pwdStrength.text}</strong>
                        </span>
                        {regConfirmPassword && (
                          <span className={`pwd-match-label ${passwordsMatch ? "matched" : "mismatched"}`}>
                            {passwordsMatch ? "✓ Passwords Match" : "✕ Passwords Differ"}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="security-tip-box">
                    <ShieldCheck size={15} className="security-tip-icon" />
                    <span>Use at least 8 characters with letters and numbers.</span>
                  </div>
                </div>

                <div className="wizard-fixed-footer">
                  <div className="wizard-dual-actions">
                    <button
                      type="button"
                      className="wizard-back-btn"
                      onClick={() => setSignupStep(2)}
                    >
                      <ArrowLeft size={16} />
                      <span>Back</span>
                    </button>

                    <button type="submit" className="clean-primary-login-btn wizard-next-btn">
                      <span>{registrationRole === "rider" ? "Continue to Rider Info" : "Continue to Profile"}</span>
                      <ArrowRight size={17} />
                    </button>
                  </div>

                  <div className="clean-switch-prompt">
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="clean-link-btn"
                      onClick={() => handleTabSwitch("login")}
                    >
                      Log In
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* ---------------------------------------------------- */}
            {/* STEP 04: RIDER INFORMATION (Rider Only)             */}
            {/* ---------------------------------------------------- */}
            {signupStep === 4 && (
              <form className="wizard-step-form" onSubmit={handleStep4Next}>
                <div className="wizard-step-body">
                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <Bike className="clean-leading-icon" size={18} />
                      <input
                        type="text"
                        className="clean-pill-input"
                        placeholder="Motorcycle Model & Year (e.g. Yamaha FZ-S)"
                        value={regBikeModel}
                        onChange={(e) => setRegBikeModel(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <ShieldCheck className="clean-leading-icon" size={18} />
                      <input
                        type="text"
                        className="clean-pill-input"
                        placeholder="BRTA Driving License Number (e.g. DK1234567)"
                        value={regDrivingLicense}
                        onChange={(e) => setRegDrivingLicense(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <FileText className="clean-leading-icon" size={18} />
                      <input
                        type="text"
                        className="clean-pill-input"
                        placeholder="Vehicle Registration Plate (e.g. Dhaka Metro-LA-12)"
                        value={regBikePlate}
                        onChange={(e) => setRegBikePlate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="rider-verification-notice">
                    <ShieldCheck size={16} className="rider-notice-icon" />
                    <div className="rider-notice-content">
                      <strong>Verification Info:</strong> License and bike registration scans can be uploaded in the Rider Portal after email confirmation.
                    </div>
                  </div>
                </div>

                <div className="wizard-fixed-footer">
                  <div className="wizard-dual-actions">
                    <button
                      type="button"
                      className="wizard-back-btn"
                      onClick={() => setSignupStep(3)}
                    >
                      <ArrowLeft size={16} />
                      <span>Back</span>
                    </button>

                    <button type="submit" className="clean-primary-login-btn wizard-next-btn">
                      <span>Continue to Profile</span>
                      <ArrowRight size={17} />
                    </button>
                  </div>

                  <div className="clean-switch-prompt">
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="clean-link-btn"
                      onClick={() => handleTabSwitch("login")}
                    >
                      Log In
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* ---------------------------------------------------- */}
            {/* STEP 05: PROFILE INFORMATION (Optional)             */}
            {/* ---------------------------------------------------- */}
            {signupStep === 5 && (
              <form className="wizard-step-form" onSubmit={handleStep5Next}>
                <div className="wizard-step-body">
                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <Phone className="clean-leading-icon" size={18} />
                      <input
                        type="tel"
                        className="clean-pill-input"
                        placeholder="Phone Number (+8801... Optional)"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="clean-split-row">
                    <div className="clean-input-group">
                      <div className="clean-pill-container">
                        <HeartHandshake className="clean-leading-icon" size={18} />
                        <input
                          type="text"
                          className="clean-pill-input"
                          placeholder="Emergency Contact"
                          value={regEmergencyName}
                          onChange={(e) => setRegEmergencyName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="clean-input-group">
                      <div className="clean-pill-container">
                        <Phone className="clean-leading-icon" size={18} />
                        <input
                          type="tel"
                          className="clean-pill-input"
                          placeholder="Emergency Phone"
                          value={regEmergencyPhone}
                          onChange={(e) => setRegEmergencyPhone(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="photo-upload-compact-row">
                    <label className="photo-dropzone-label">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={handlePhotoSelect}
                      />
                      {profilePhotoBase64 ? (
                        <div className="photo-preview-wrapper-compact">
                          <img src={profilePhotoBase64} alt="Avatar" className="photo-preview-img" />
                          <span className="photo-change-badge">Change</span>
                        </div>
                      ) : (
                        <div className="photo-empty-pill">
                          <Camera size={16} />
                          <span>Add Profile Photo (Optional)</span>
                        </div>
                      )}
                    </label>

                    {profilePhotoBase64 && (
                      <button
                        type="button"
                        className="photo-remove-btn"
                        onClick={() => setProfilePhotoBase64(null)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <div className="wizard-fixed-footer">
                  <div className="wizard-dual-actions">
                    <button
                      type="button"
                      className="wizard-back-btn"
                      onClick={() => {
                        if (registrationRole === "passenger") {
                          setSignupStep(3);
                        } else {
                          setSignupStep(4);
                        }
                      }}
                    >
                      <ArrowLeft size={16} />
                      <span>Back</span>
                    </button>

                    <div className="wizard-forward-group">
                      <button
                        type="button"
                        className="wizard-skip-btn"
                        onClick={() => handleStep5Next()}
                      >
                        Skip for Now
                      </button>

                      <button type="submit" className="clean-primary-login-btn wizard-next-btn">
                        <span>Review Info</span>
                        <ArrowRight size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="clean-switch-prompt">
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="clean-link-btn"
                      onClick={() => handleTabSwitch("login")}
                    >
                      Log In
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* ---------------------------------------------------- */}
            {/* STEP 06: FINAL REVIEW & CREATE ACCOUNT              */}
            {/* ---------------------------------------------------- */}
            {signupStep === 6 && (
              <form className="wizard-step-form" onSubmit={handleFinalSignupSubmit}>
                <div className="wizard-step-body">
                  <div className="review-compact-grid">
                    <div className="review-compact-tile">
                      <div className="review-tile-top">
                        <span className="tile-badge-role">{registrationRole === "rider" ? "Rider Account" : "Passenger Account"}</span>
                        <button type="button" className="tile-edit-link" onClick={() => setSignupStep(1)}>Edit</button>
                      </div>
                      <div className="tile-main-text">{regFullName}</div>
                      <div className="tile-sub-text">{regEmail}</div>
                    </div>

                    <div className="review-compact-tile">
                      <div className="review-tile-top">
                        <span className="tile-section-tag">Academic</span>
                        <button type="button" className="tile-edit-link" onClick={() => setSignupStep(2)}>Edit</button>
                      </div>
                      <div className="tile-main-text">{selectedUni?.name || "University"}</div>
                      <div className="tile-sub-text">{regDepartment || "Dept"} {regBatch ? `(${regBatch})` : ""} {regStudentId ? `• ID: ${regStudentId}` : ""}</div>
                    </div>

                    {registrationRole === "rider" && (
                      <div className="review-compact-tile">
                        <div className="review-tile-top">
                          <span className="tile-section-tag">Vehicle & License</span>
                          <button type="button" className="tile-edit-link" onClick={() => setSignupStep(4)}>Edit</button>
                        </div>
                        <div className="tile-main-text">{regBikeModel || "Motorcycle (Pending details)"}</div>
                        <div className="tile-sub-text">License: {regDrivingLicense || "Pending"} • Plate: {regBikePlate || "Pending"}</div>
                      </div>
                    )}

                    <div className="review-compact-tile">
                      <div className="review-tile-top">
                        <span className="tile-section-tag">Security & Profile</span>
                        <button type="button" className="tile-edit-link" onClick={() => setSignupStep(5)}>Edit</button>
                      </div>
                      <div className="tile-main-text">Phone: {regPhone || "Not set (optional)"}</div>
                      <div className="tile-sub-text">Password: •••••••• {profilePhotoBase64 ? "• Photo added" : ""}</div>
                    </div>
                  </div>

                  <div className="agreements-compact-box">
                    <label className="clean-checkbox-label">
                      <input
                        type="checkbox"
                        className="clean-checkbox-native"
                        checked={agreeSafetyCharter}
                        onChange={(e) => setAgreeSafetyCharter(e.target.checked)}
                        required
                      />
                      <span className="clean-checkbox-box" />
                      <span className="agreement-text">
                        I agree to the <strong>University Ride-Sharing Safety Charter</strong> & Terms of Service.
                      </span>
                    </label>
                  </div>
                </div>

                <div className="wizard-fixed-footer">
                  <div className="wizard-dual-actions">
                    <button
                      type="button"
                      className="wizard-back-btn"
                      onClick={() => setSignupStep(5)}
                      disabled={isLoading}
                    >
                      <ArrowLeft size={16} />
                      <span>Back</span>
                    </button>

                    <button
                      type="submit"
                      className="clean-primary-login-btn wizard-submit-btn"
                      disabled={isLoading || !agreeSafetyCharter || !agreeTerms}
                    >
                      <span>{isLoading ? "Creating Account..." : "Create Account"}</span>
                    </button>
                  </div>

                  <div className="clean-switch-prompt">
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="clean-link-btn"
                      onClick={() => handleTabSwitch("login")}
                    >
                      Log In
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthCard;
