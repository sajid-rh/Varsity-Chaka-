import React from "react";
import { AuthCard } from "./AuthCard";
import "./LoginPage.css";

interface LoginPageProps {
  initialTab?: "login" | "signup";
  isAdminLogin?: boolean;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  initialTab = "login",
  isAdminLogin = false,
}) => {
  return (
    <div className="varsity-clean-viewport">
      {/* Top-Left Navigation: Back to Public Website */}
      <a
        href="#/"
        className="back-to-website-btn"
        aria-label="Back to Website"
        onClick={(e) => {
          e.preventDefault();
          window.location.hash = "#/";
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="back-icon"
          aria-hidden="true"
        >
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        <span>Back to Website</span>
      </a>

      {/* Decorative Corner Waves (Contained with zero overflow) */}
      <div className="corner-waves-container" aria-hidden="true">
        {/* Decorative Top-Left Corner Waves (Exact match to reference) */}
        <svg
          className="corner-waves corner-waves-top-left"
          viewBox="0 0 500 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow: "hidden" }}
        >
          <path
            d="M-40 -40 C120 40 180 160 120 280 C80 360 -20 390 -40 400 Z"
            fill="#e0f2fe"
            opacity="0.85"
          />
          <path
            d="M-40 -40 C90 10 130 110 80 200 C40 270 -20 290 -40 300 Z"
            fill="#bae6fd"
            opacity="0.9"
          />
          <path
            d="M-40 -40 C60 -10 90 60 50 130 C15 180 -20 200 -40 210 Z"
            fill="#7dd3fc"
            opacity="0.95"
          />
        </svg>

        {/* Decorative Bottom-Right Corner Waves (Exact match to reference) */}
        <svg
          className="corner-waves corner-waves-bottom-right"
          viewBox="0 0 500 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ overflow: "hidden" }}
        >
          <path
            d="M500 400 C380 360 320 240 380 120 C420 40 500 10 500 0 Z"
            fill="#e0f2fe"
            opacity="0.85"
          />
          <path
            d="M500 400 C410 390 370 290 420 200 C460 130 500 110 500 100 Z"
            fill="#bae6fd"
            opacity="0.9"
          />
          <path
            d="M500 400 C440 410 410 340 450 270 C485 220 500 200 500 190 Z"
            fill="#7dd3fc"
            opacity="0.95"
          />
        </svg>
      </div>

      {/* Main Centered Login Card */}
      <main className="auth-card-main-container">
        <AuthCard initialTab={initialTab} isAdminLogin={isAdminLogin} />
      </main>
    </div>
  );
};

export default LoginPage;
