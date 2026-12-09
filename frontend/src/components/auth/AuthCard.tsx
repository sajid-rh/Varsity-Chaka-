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
  FileText,
  Sparkles,
  Upload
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
  // Dynamic Student Login Role Selection (Unselected by default, explicit Passenger vs Rider unless specified in URL)
  const [loginRole, setLoginRole] = useState<"passenger" | "rider" | null>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash || "";
      const search = window.location.search || "";
      if (hash.includes("role=passenger") || search.includes("role=passenger")) return "passenger";
      if (hash.includes("role=rider") || search.includes("role=rider")) return "rider";
    }
    return null;
  });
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
        hash.includes("uni-admin") ||
        hash.includes("role=uni-admin") ||
        hash.includes("role=university_admin") ||
        search.includes("admin=1") ||
        search.includes("role=admin") ||
        search.includes("uni-admin") ||
        search.includes("role=uni-admin") ||
        search.includes("role=university_admin")
      );
    }
    return false;
  });

  useEffect(() => {
    const checkRoleAndAdmin = () => {
      const hash = window.location.hash || "";
      const search = window.location.search || "";
      setIsAdminLogin(
        hash.includes("admin=1") ||
        hash.includes("role=admin") ||
        hash.includes("admin/login") ||
        hash.includes("uni-admin") ||
        hash.includes("role=uni-admin") ||
        hash.includes("role=university_admin") ||
        search.includes("admin=1") ||
        search.includes("role=admin") ||
        search.includes("uni-admin") ||
        search.includes("role=uni-admin") ||
        search.includes("role=university_admin")
      );
      if (hash.includes("role=passenger") || search.includes("role=passenger")) {
        setLoginRole("passenger");
        setRegistrationRole("passenger");
      } else if (hash.includes("role=rider") || search.includes("role=rider")) {
        setLoginRole("rider");
        setRegistrationRole("rider");
      }
    };
    checkRoleAndAdmin();
    window.addEventListener("hashchange", checkRoleAndAdmin);
    return () => window.removeEventListener("hashchange", checkRoleAndAdmin);
  }, []);

  const handleRoleSelect = (role: "passenger" | "rider") => {
    setLoginRole((prev) => (prev === role ? null : role));
    setRoleError(null);
    setErrorMessage(null);
  };

  // ==========================================
  // SIGN UP 6-STEP WIZARD STATE
  // ==========================================
  const [signupStep, setSignupStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);

  // Step 1: Basic Information & Role (Defaults to Rider as required)
  const [registrationRole, setRegistrationRole] = useState<"passenger" | "rider">("rider");
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regGender, setRegGender] = useState<"male" | "female" | "">("");

  // Step 2: Academic Information
  const [universities, setUniversities] = useState<UniversityItem[]>([]);
  const [selectedUniId, setSelectedUniId] = useState<number | null>(null);
  const [regStudentId, setRegStudentId] = useState("");
  const [regDepartment, setRegDepartment] = useState("");
  const [regBatch, setRegBatch] = useState("");
  const [regUniIdCardImage, setRegUniIdCardImage] = useState<string | null>(null);
  const [regNidCardImage, setRegNidCardImage] = useState<string | null>(null);

  // Step 3: Account Security
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // Step 4: Rider Information (Riders only)
  const [regBikeBrand, setRegBikeBrand] = useState("");
  const [regBikeModel, setRegBikeModel] = useState("");
  const [regBikeYear, setRegBikeYear] = useState("2026");
  const [regBikeColor, setRegBikeColor] = useState("");
  const [regBikePlate, setRegBikePlate] = useState("");
  const [regDrivingLicense, setRegDrivingLicense] = useState("");
  const [regBikeRegDocNo, setRegBikeRegDocNo] = useState("");
  const [regBikeCc, setRegBikeCc] = useState("");
  const [regBikeIsActive, setRegBikeIsActive] = useState(true);
  const [regLicensePhoto, setRegLicensePhoto] = useState<string | null>(null);
  const [regBikeRegPhoto, setRegBikeRegPhoto] = useState<string | null>(null);
  const [regBikeWithPlatePhoto, setRegBikeWithPlatePhoto] = useState<string | null>(null);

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
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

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
      const search = window.location.search || "";
      const isPassenger = hash.includes("role=passenger") || search.includes("role=passenger");
      if (hash.includes("tab=signup") || hash.includes("#/register") || hash.includes("#/signup")) {
        setActiveTab("signup");
        setRegistrationRole(isPassenger ? "passenger" : "rider");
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
    if (!regFullName.trim() || !regEmail.trim().includes("@") || !regGender) return false;
    if (targetStep === 2) return true;
    if (!selectedUniId || !regDepartment.trim() || !regStudentId.trim() || !regUniIdCardImage || !regNidCardImage) return false;
    if (targetStep === 3) return true;
    if (regPassword.length < 8 || regPassword !== regConfirmPassword) return false;
    if (targetStep === 4) return registrationRole === "rider";
    if (registrationRole === "rider") {
      if (
        !regBikeBrand.trim() ||
        !regBikeModel.trim() ||
        !regBikeYear.trim() ||
        !regBikeColor.trim() ||
        !regBikePlate.trim() ||
        !regDrivingLicense.trim() ||
        !regLicensePhoto ||
        !regBikeRegPhoto ||
        !regBikeWithPlatePhoto
      ) {
        return false;
      }
    }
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
    if (!regGender) {
      setErrorMessage("Please select Male or Female.");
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
    if (!regStudentId.trim()) {
      setErrorMessage("Please enter your university Student ID.");
      return;
    }
    if (!regUniIdCardImage) {
      setErrorMessage("Please upload an image of your University ID card.");
      return;
    }
    if (!regNidCardImage) {
      setErrorMessage("Please upload an image of your NID card.");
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

  const handleRiderDocUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setErrorMessage("Image size must be under 4MB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setter(reader.result);
        setErrorMessage(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Step 4 Validation (Rider Info)
  const handleStep4Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!regBikeBrand.trim()) {
      setErrorMessage("Please enter your motorcycle brand (e.g. Yamaha, Honda).");
      return;
    }
    if (!regBikeModel.trim()) {
      setErrorMessage("Please enter your motorcycle model name (e.g. FZS V3).");
      return;
    }
    if (!regBikeYear.trim()) {
      setErrorMessage("Please enter the motorcycle model year.");
      return;
    }
    if (!regBikeColor.trim()) {
      setErrorMessage("Please enter your motorcycle color.");
      return;
    }
    if (!regBikePlate.trim()) {
      setErrorMessage("Please enter your vehicle registration number / plate.");
      return;
    }
    if (!regDrivingLicense.trim()) {
      setErrorMessage("Please enter your BRTA driving license number.");
      return;
    }
    if (!regLicensePhoto) {
      setErrorMessage("Please upload a photo of your Driver's License.");
      return;
    }
    if (!regBikeRegPhoto) {
      setErrorMessage("Please upload a photo of your Bike Registration document.");
      return;
    }
    if (!regBikeWithPlatePhoto) {
      setErrorMessage("Please upload a picture of your bike showing the license plate.");
      return;
    }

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
        gender: regGender || undefined,
        password: regPassword,
        phone: regPhone.trim() || undefined,
        department: regDepartment.trim() || undefined,
        batch: regBatch.trim() || undefined,
        emergency_contact_name: regEmergencyName.trim() || undefined,
        emergency_contact_phone: regEmergencyPhone.trim() || undefined,
        profile_photo: profilePhotoBase64 || undefined,
        student_id_card_url: regUniIdCardImage || undefined,
        nid_card_url: regNidCardImage || undefined,
        is_rider: registrationRole === "rider",
        driving_license_number: registrationRole === "rider" && regDrivingLicense.trim() ? regDrivingLicense.trim() : undefined,
        bike_brand: registrationRole === "rider" && regBikeBrand.trim() ? regBikeBrand.trim() : undefined,
        bike_model: registrationRole === "rider" && regBikeModel.trim() ? regBikeModel.trim() : undefined,
        bike_year: registrationRole === "rider" && regBikeYear.trim() ? parseInt(regBikeYear.trim(), 10) || undefined : undefined,
        bike_color: registrationRole === "rider" && regBikeColor.trim() ? regBikeColor.trim() : undefined,
        bike_plate: registrationRole === "rider" && regBikePlate.trim() ? regBikePlate.trim() : undefined,
        bike_reg_doc_no: registrationRole === "rider" && regBikeRegDocNo.trim() ? regBikeRegDocNo.trim() : undefined,
        bike_cc: registrationRole === "rider" && regBikeCc.trim() ? parseInt(regBikeCc.trim(), 10) || undefined : undefined,
        bike_is_active: registrationRole === "rider" ? regBikeIsActive : undefined,
        license_front_url: registrationRole === "rider" ? regLicensePhoto || undefined : undefined,
        bike_registration_photo_url: registrationRole === "rider" ? regBikeRegPhoto || undefined : undefined,
        bike_with_plate_photo_url: registrationRole === "rider" ? regBikeWithPlatePhoto || undefined : undefined,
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
          "Registration successful! Please verify your university email. After email verification, your University Admin & Superadmin will review and approve your account."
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
    setUnverifiedEmail(null);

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
      if (loginRole) {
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
          if (
            result.error &&
            (result.error.toLowerCase().includes("registered as") ||
              result.error.toLowerCase().includes("cannot log in") ||
              result.error.toLowerCase().includes("rider") ||
              result.error.toLowerCase().includes("passenger"))
          ) {
            msg = result.error;
          } else {
            msg = "Your university email has not been verified yet. Check your inbox for the verification link.";
            if (emailOrUser.includes("@")) {
              setUnverifiedEmail(emailOrUser);
            }
          }
        } else if (result.isNetworkError) {
          msg = "Unable to connect to the Varsity Chaka server. Please try again.";
        }
        setErrorMessage(msg);
      } else {
        const authUser = result.data.user;

        // Commit auth session first so user profile is available in storage
        setAuth(result.data.access_token, authUser, rememberMe);
        sessionStorage.setItem("riderPlayed", "pending");

        const isAdministrativeUser =
          authUser.role === "admin" ||
          authUser.role === "super_admin" ||
          authUser.role === "university_admin" ||
          authUser.role === "enterprise_admin";

        // Respect chosen portal mode for dual-role students while keeping single-role separation
        if (authUser.role === "student" && !isAdminLogin) {
          const intendedMode = result.data.active_mode || loginRole;
          const modeToSet =
            intendedMode === "passenger" && authUser.is_passenger
              ? "passenger"
              : intendedMode === "rider" && authUser.is_rider
              ? "rider"
              : authUser.is_rider && !authUser.is_passenger
              ? "rider"
              : "passenger";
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
            <div className="login-as-label">
              Login as <span style={{ color: "#ef4444", fontWeight: 700 }} title="Mandatory role selection">*</span>
            </div>
            <div 
              className={`login-role-cards-row ${roleError && !loginRole ? "has-role-error" : ""}`} 
              role="radiogroup" 
              aria-label="Select Login Role"
            >
              <button
                type="button"
                role="radio"
                aria-checked={loginRole === "passenger"}
                className={`compact-role-card ${loginRole === "passenger" ? "selected" : ""} ${roleError && !loginRole ? "error-border" : ""}`}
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
                className={`compact-role-card ${loginRole === "rider" ? "selected" : ""} ${roleError && !loginRole ? "error-border" : ""}`}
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
              <div className="compact-role-error" role="alert" style={{ color: "#dc2626", fontWeight: 600, fontSize: "0.82rem", marginTop: "0.45rem", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <AlertCircle size={14} color="#dc2626" />
                <span>{roleError}</span>
              </div>
            )}
          </div>
        )}

        {/* Feedback Alert Banners */}
        {errorMessage && (
          <div className="clean-feedback-banner error" role="alert">
            <AlertCircle size={15} />
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span>{errorMessage}</span>
              {unverifiedEmail && (
                <a
                  href={`#/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                  style={{ color: "#0284c7", fontWeight: 700, fontSize: "0.84rem", textDecoration: "underline", marginTop: "2px" }}
                >
                  Verify or Resend Link &rarr;
                </a>
              )}
            </div>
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

                  <div className="clean-input-group">
                    <div className="clean-pill-container">
                      <User className="clean-leading-icon" size={18} />
                      <select
                        className="clean-pill-input clean-select-input"
                        value={regGender}
                        onChange={(e) => setRegGender(e.target.value as "male" | "female" | "")}
                        required
                      >
                        <option value="" disabled>Select Gender (Male / Female)</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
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
                          placeholder="Student ID"
                          value={regStudentId}
                          onChange={(e) => setRegStudentId(e.target.value)}
                          required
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

                  {/* University ID Card & NID Card Image Uploads */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <label
                      className={`clean-doc-upload-tile ${regUniIdCardImage ? "uploaded" : ""}`}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleRiderDocUpload(e, setRegUniIdCardImage)}
                      />
                      {regUniIdCardImage ? (
                        <img src={regUniIdCardImage} alt="University ID Card" style={{ width: "44px", height: "32px", objectFit: "cover", borderRadius: "6px" }} />
                      ) : (
                        <Upload size={18} color="#0c66e4" />
                      )}
                      <span className="clean-doc-upload-title">
                        University ID Card Image <span style={{ color: "#ef4444" }}>*</span>
                      </span>
                      <span className="clean-doc-upload-status">
                        {regUniIdCardImage ? "Uploaded ✓" : "Upload image"}
                      </span>
                    </label>

                    <label
                      className={`clean-doc-upload-tile ${regNidCardImage ? "uploaded" : ""}`}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleRiderDocUpload(e, setRegNidCardImage)}
                      />
                      {regNidCardImage ? (
                        <img src={regNidCardImage} alt="NID Card" style={{ width: "44px", height: "32px", objectFit: "cover", borderRadius: "6px" }} />
                      ) : (
                        <Upload size={18} color="#0c66e4" />
                      )}
                      <span className="clean-doc-upload-title">
                        NID Card Image <span style={{ color: "#ef4444" }}>*</span>
                      </span>
                      <span className="clean-doc-upload-status">
                        {regNidCardImage ? "Uploaded ✓" : "Upload image"}
                      </span>
                    </label>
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
                <div className="wizard-step-body" style={{ gap: "0.85rem" }}>
                  {/* Row 1: Motorcycle Brand & Model Name */}
                  <div className="clean-split-row">
                    <div className="clean-input-group">
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem", display: "block" }}>
                        Motorcycle Brand <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <div className="clean-pill-container">
                        <Bike className="clean-leading-icon" size={17} />
                        <input
                          type="text"
                          className="clean-pill-input"
                          placeholder="e.g. Yamaha, Honda, Bajaj"
                          value={regBikeBrand}
                          onChange={(e) => setRegBikeBrand(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="clean-input-group">
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem", display: "block" }}>
                        Model Name <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <div className="clean-pill-container">
                        <Bike className="clean-leading-icon" size={17} />
                        <input
                          type="text"
                          className="clean-pill-input"
                          placeholder="e.g. FZS V3, CB Hornet"
                          value={regBikeModel}
                          onChange={(e) => setRegBikeModel(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Model Year & Color */}
                  <div className="clean-split-row">
                    <div className="clean-input-group">
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem", display: "block" }}>
                        Model Year <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <div className="clean-pill-container">
                        <Calendar className="clean-leading-icon" size={17} />
                        <input
                          type="number"
                          min={1990}
                          max={2035}
                          className="clean-pill-input"
                          placeholder="2026"
                          value={regBikeYear}
                          onChange={(e) => setRegBikeYear(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="clean-input-group">
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem", display: "block" }}>
                        Color <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <div className="clean-pill-container">
                        <Sparkles className="clean-leading-icon" size={17} />
                        <input
                          type="text"
                          className="clean-pill-input"
                          placeholder="e.g. Matte Black, Red"
                          value={regBikeColor}
                          onChange={(e) => setRegBikeColor(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Registration Number / Plate & BRTA Driving License Number */}
                  <div className="clean-split-row">
                    <div className="clean-input-group">
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem", display: "block" }}>
                        Registration Number / Plate <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <div className="clean-pill-container">
                        <FileText className="clean-leading-icon" size={17} />
                        <input
                          type="text"
                          className="clean-pill-input"
                          placeholder="e.g. Dhaka Metro-La 12-3456"
                          value={regBikePlate}
                          onChange={(e) => setRegBikePlate(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="clean-input-group">
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem", display: "block" }}>
                        BRTA Driving License No. <span style={{ color: "#ef4444" }}>*</span>
                      </label>
                      <div className="clean-pill-container">
                        <ShieldCheck className="clean-leading-icon" size={17} />
                        <input
                          type="text"
                          className="clean-pill-input"
                          placeholder="e.g. DK1234567"
                          value={regDrivingLicense}
                          onChange={(e) => setRegDrivingLicense(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 4: BRTA Registration Document No. & Engine Capacity (CC) */}
                  <div className="clean-split-row">
                    <div className="clean-input-group">
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem", display: "block" }}>
                        BRTA Registration Document No.
                      </label>
                      <div className="clean-pill-container">
                        <FileText className="clean-leading-icon" size={17} />
                        <input
                          type="text"
                          className="clean-pill-input"
                          placeholder="Optional BRTA Reg. No"
                          value={regBikeRegDocNo}
                          onChange={(e) => setRegBikeRegDocNo(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="clean-input-group">
                      <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#334155", marginBottom: "0.3rem", display: "block" }}>
                        Engine Capacity (CC)
                      </label>
                      <div className="clean-pill-container">
                        <Bike className="clean-leading-icon" size={17} />
                        <input
                          type="number"
                          min={50}
                          max={2500}
                          className="clean-pill-input"
                          placeholder="e.g. 150"
                          value={regBikeCc}
                          onChange={(e) => setRegBikeCc(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Required Verification Photos (3 Uploads) */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "0.65rem" }}>
                    <label
                      className={`clean-doc-upload-tile ${regLicensePhoto ? "uploaded" : ""}`}
                      style={{ minHeight: "92px" }}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleRiderDocUpload(e, setRegLicensePhoto)}
                      />
                      {regLicensePhoto ? (
                        <img src={regLicensePhoto} alt="Driver license" style={{ width: "44px", height: "34px", objectFit: "cover", borderRadius: "6px" }} />
                      ) : (
                        <Upload size={18} color="#0c66e4" />
                      )}
                      <span className="clean-doc-upload-title">
                        Driver&apos;s License Image <span style={{ color: "#ef4444" }}>*</span>
                      </span>
                      <span className="clean-doc-upload-status">
                        {regLicensePhoto ? "Uploaded ✓" : "Upload image"}
                      </span>
                    </label>

                    <label
                      className={`clean-doc-upload-tile ${regBikeRegPhoto ? "uploaded" : ""}`}
                      style={{ minHeight: "92px" }}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleRiderDocUpload(e, setRegBikeRegPhoto)}
                      />
                      {regBikeRegPhoto ? (
                        <img src={regBikeRegPhoto} alt="Bike registration" style={{ width: "44px", height: "34px", objectFit: "cover", borderRadius: "6px" }} />
                      ) : (
                        <Upload size={18} color="#0c66e4" />
                      )}
                      <span className="clean-doc-upload-title">
                        Bike Registration Image <span style={{ color: "#ef4444" }}>*</span>
                      </span>
                      <span className="clean-doc-upload-status">
                        {regBikeRegPhoto ? "Uploaded ✓" : "Upload image"}
                      </span>
                    </label>

                    <label
                      className={`clean-doc-upload-tile ${regBikeWithPlatePhoto ? "uploaded" : ""}`}
                      style={{ minHeight: "92px" }}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleRiderDocUpload(e, setRegBikeWithPlatePhoto)}
                      />
                      {regBikeWithPlatePhoto ? (
                        <img src={regBikeWithPlatePhoto} alt="Bike with plate" style={{ width: "44px", height: "34px", objectFit: "cover", borderRadius: "6px" }} />
                      ) : (
                        <Upload size={18} color="#0c66e4" />
                      )}
                      <span className="clean-doc-upload-title">
                        Bike Image w/ Plate <span style={{ color: "#ef4444" }}>*</span>
                      </span>
                      <span className="clean-doc-upload-status">
                        {regBikeWithPlatePhoto ? "Uploaded ✓" : "Upload image"}
                      </span>
                    </label>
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
                      <div className="tile-sub-text">
                        {regEmail}
                        {regGender ? ` • ${regGender === "male" ? "Male" : "Female"}` : ""}
                      </div>
                    </div>

                    <div className="review-compact-tile">
                      <div className="review-tile-top">
                        <span className="tile-section-tag">Academic</span>
                        <button type="button" className="tile-edit-link" onClick={() => setSignupStep(2)}>Edit</button>
                      </div>
                      <div className="tile-main-text">{selectedUni?.name || "University"}</div>
                      <div className="tile-sub-text">{regDepartment || "Dept"} {regBatch ? `(${regBatch})` : ""} {regStudentId ? `• ID: ${regStudentId}` : ""}</div>
                      {(regUniIdCardImage || regNidCardImage) && (
                        <div style={{ display: "flex", gap: "0.45rem", marginTop: "0.35rem", flexWrap: "wrap" }}>
                          {regUniIdCardImage && (
                            <div className="clean-review-chip">
                              <img src={regUniIdCardImage} alt="Uni ID" style={{ width: "18px", height: "14px", objectFit: "cover", borderRadius: "3px" }} />
                              <span>Uni ID ✓</span>
                            </div>
                          )}
                          {regNidCardImage && (
                            <div className="clean-review-chip">
                              <img src={regNidCardImage} alt="NID" style={{ width: "18px", height: "14px", objectFit: "cover", borderRadius: "3px" }} />
                              <span>NID ✓</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {registrationRole === "rider" && (
                      <div className="review-compact-tile">
                        <div className="review-tile-top">
                          <span className="tile-section-tag">Vehicle & License</span>
                          <button type="button" className="tile-edit-link" onClick={() => setSignupStep(4)}>Edit</button>
                        </div>
                        <div className="tile-main-text">
                          {[regBikeBrand, regBikeModel].filter(Boolean).join(" ") || "Motorcycle"} {regBikeYear ? `(${regBikeYear})` : ""}
                        </div>
                        <div className="tile-sub-text">
                          Color: {regBikeColor || "—"} • Plate: {regBikePlate || "—"} • License: {regDrivingLicense || "—"}
                        </div>
                        {(regLicensePhoto || regBikeRegPhoto || regBikeWithPlatePhoto) && (
                          <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.35rem", flexWrap: "wrap" }}>
                            {regLicensePhoto && (
                              <div className="clean-review-chip">
                                <img src={regLicensePhoto} alt="License" style={{ width: "18px", height: "14px", objectFit: "cover", borderRadius: "3px" }} />
                                <span>License ✓</span>
                              </div>
                            )}
                            {regBikeRegPhoto && (
                              <div className="clean-review-chip">
                                <img src={regBikeRegPhoto} alt="Bike Reg" style={{ width: "18px", height: "14px", objectFit: "cover", borderRadius: "3px" }} />
                                <span>Bike Reg ✓</span>
                              </div>
                            )}
                            {regBikeWithPlatePhoto && (
                              <div className="clean-review-chip">
                                <img src={regBikeWithPlatePhoto} alt="Bike & Plate" style={{ width: "18px", height: "14px", objectFit: "cover", borderRadius: "3px" }} />
                                <span>Bike w/ Plate ✓</span>
                              </div>
                            )}
                          </div>
                        )}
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
