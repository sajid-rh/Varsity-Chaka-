import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { LiquidCheckout } from "../components/ui/liquid-glass-checkout";
import { fetchWithAuth, getUser, isAuthenticated } from "../utils/auth.js";
import PeekRating from "./PeekRating";

/**
 * Official bKash Origami Logo & Wordmark
 */
export function BkashLogo({ height = 36, className = "", style = {} }) {
  const iconSize = Math.max(18, Math.round(height * 0.78));
  const wordSize = Math.max(14, Math.round(height * 0.52));
  return (
    <span
      className={`checkout-bkash-logo ${className}`.trim()}
      style={{
        display: "inline-flex",
        alignItems: "center",
        verticalAlign: "middle",
        ...style,
      }}
    >
      <img
        src="/images/bkash-logo.png"
        alt="bKash"
        className="checkout-bkash-logo-light"
        style={{
          height: height,
          width: "auto",
          maxHeight: height,
          objectFit: "contain",
          verticalAlign: "middle",
        }}
      />
      <span
        className="checkout-bkash-logo-dark"
        style={{
          alignItems: "center",
          gap: Math.max(6, Math.round(height * 0.18)),
          lineHeight: 1,
        }}
      >
        <BkashIcon size={iconSize} />
        <span
          style={{
            fontSize: wordSize,
            fontWeight: 800,
            letterSpacing: "-0.02em",
            color: "#f8fafc",
            fontFamily: "Inter, system-ui, sans-serif",
          }}
        >
          bKash
        </span>
      </span>
    </span>
  );
}

/**
 * Official bKash Origami Bird Icon
 */
export function BkashIcon({ size = 26, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: "inline-block", verticalAlign: "middle" }}
    >
      <polygon points="34,13 46,9 36,21" fill="#FF529A" />
      <polygon points="18,7 34,13 25,25" fill="#F01874" />
      <polygon points="9,22 25,25 19,37" fill="#E2136E" />
      <polygon points="25,25 36,21 19,37" fill="#C20D5B" />
      <polygon points="3,32 9,22 13,38" fill="#F01874" />
      <polygon points="3,32 13,38 5,43" fill="#A8074D" />
    </svg>
  );
}

/**
 * Clean Banking Card Icon
 */
export function CardIcon({ size = 22, color = "currentColor", className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ display: "inline-block", verticalAlign: "middle" }}
    >
      <rect x="2" y="5" width="20" height="14" rx="3" />
      <line x1="2" y1="10" x2="22" y2="10" />
      <line x1="6" y1="15" x2="10" y2="15" />
    </svg>
  );
}

/**
 * Clean Cash / Banknote Icon
 */
export function CashIcon({ size = 22, color = "currentColor", className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ display: "inline-block", verticalAlign: "middle" }}
    >
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2" />
      <path d="M6 12h.01M18 12h.01" />
    </svg>
  );
}

/**
 * Dedicated bKash Payment Form with Official Logo
 */
function BkashPaymentSection({ amount, rideInfo, user, onPay, isProcessing }) {
  const [bkashNumber, setBkashNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [pin, setPin] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [localSubmitting, setLocalSubmitting] = useState(false);

  const formatNumber = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 11);
    setBkashNumber(digits);
    if (fieldErrors.number) setFieldErrors((prev) => ({ ...prev, number: "" }));
  };

  const handleVerificationChange = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 6);
    setVerificationCode(digits);
    if (fieldErrors.code) setFieldErrors((prev) => ({ ...prev, code: "" }));
  };

  const handlePinChange = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 5);
    setPin(digits);
    if (fieldErrors.pin) setFieldErrors((prev) => ({ ...prev, pin: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^01[3-9]\d{8}$/.test(bkashNumber)) {
      errs.number = "Enter valid 11-digit Bangladeshi mobile number (013-019)";
    }
    if (!/^\d{4,6}$/.test(verificationCode)) {
      errs.code = "Enter valid verification code (e.g. 123456)";
    }
    if (!/^\d{5}$/.test(pin)) {
      errs.pin = "Enter 5-digit bKash PIN";
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setLocalSubmitting(true);
    try {
      await onPay({
        method: "bkash",
        brand: "bKash",
        number: bkashNumber,
        account: bkashNumber,
        verification_code: verificationCode,
        name: user.full_name || "Student Commuter",
        cvc: pin,
        pin: pin,
        expiry: "MFS",
      });
    } catch {
      // Error handled by parent
    } finally {
      setLocalSubmitting(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "checkoutFadeIn 0.32s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {/* Modern Centered bKash Payment Box with Official Logo */}
      <div
        className="card"
        style={{
          width: 440,
          maxWidth: "100%",
          padding: "32px 30px",
          borderRadius: 24,
          background: "var(--bg-surface, #ffffff)",
          border: "1px solid var(--border-subtle, #e2e8f0)",
          boxShadow: "0 20px 45px -12px rgba(226, 19, 110, 0.12), 0 4px 18px rgba(0, 0, 0, 0.04)",
        }}
      >
        {/* Header with Official bKash Logo & Amount */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: "18px",
            borderBottom: "1px solid var(--border-subtle, #f1f5f9)",
            marginBottom: "22px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <BkashLogo height={40} />
            <div style={{ fontSize: "0.76rem", color: "var(--text-light, #64748b)", fontWeight: 500 }}>
              Varsity Chaka Peer Mobility
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.68rem", textTransform: "uppercase", fontWeight: 700, color: "var(--text-muted, #64748b)", letterSpacing: "0.05em" }}>
              Amount to Pay
            </div>
            <div style={{ fontSize: "1.75rem", fontWeight: 900, color: "#E2136E", fontFamily: "tabular-nums", lineHeight: 1.1 }}>
              ৳{amount}
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* 1. Account Number */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
              bKash Mobile Account Number
            </label>
            <div
              className="checkout-bkash-field-box"
              style={{
                display: "flex",
                alignItems: "center",
                padding: "0 14px",
                height: 48,
                borderRadius: 12,
                background: "var(--bg-subtle, #f8fafc)",
                border: fieldErrors.number ? "1.5px solid #ef4444" : "1.5px solid var(--border-subtle, #e2e8f0)",
                transition: "border-color 0.2s ease",
              }}
            >
              <input
                type="tel"
                className="checkout-bare-input"
                value={bkashNumber}
                onChange={(e) => formatNumber(e.target.value)}
                placeholder="e.g. 017XXXXXXXX"
                maxLength={11}
                disabled={localSubmitting || isProcessing}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: "0.96rem",
                  fontWeight: 600,
                  color: "var(--text-main)",
                  letterSpacing: "0.04em",
                }}
              />
              <span style={{ fontSize: "0.74rem", fontWeight: 800, color: "#E2136E", flexShrink: 0, marginLeft: 8 }}>bKash</span>
            </div>
            {fieldErrors.number && (
              <span style={{ fontSize: "0.75rem", color: "#ef4444", marginTop: "4px", display: "block" }}>
                {fieldErrors.number}
              </span>
            )}
          </div>

          {/* 2. Verification Code (Replaced Account Holder Name) */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
              Verification Code (OTP)
            </label>
            <div
              className="checkout-bkash-field-box"
              style={{
                display: "flex",
                alignItems: "center",
                padding: "0 14px",
                height: 48,
                borderRadius: 12,
                background: "var(--bg-subtle, #f8fafc)",
                border: fieldErrors.code ? "1.5px solid #ef4444" : "1.5px solid var(--border-subtle, #e2e8f0)",
                transition: "border-color 0.2s ease",
              }}
            >
              <input
                type="text"
                inputMode="numeric"
                className="checkout-bare-input"
                value={verificationCode}
                onChange={(e) => handleVerificationChange(e.target.value)}
                placeholder="Enter 6-digit code (e.g. 123456)"
                maxLength={6}
                disabled={localSubmitting || isProcessing}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: "0.96rem",
                  fontWeight: 600,
                  color: "var(--text-main)",
                  letterSpacing: "0.08em",
                }}
              />
              <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--text-muted, #64748b)", flexShrink: 0, marginLeft: 8 }}>
                OTP
              </span>
            </div>
            {fieldErrors.code && (
              <span style={{ fontSize: "0.75rem", color: "#ef4444", marginTop: "4px", display: "block" }}>
                {fieldErrors.code}
              </span>
            )}
          </div>

          {/* 3. bKash 5-Digit PIN */}
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
              bKash 5-Digit PIN
            </label>
            <div
              className="checkout-bkash-field-box"
              style={{
                display: "flex",
                alignItems: "center",
                padding: "0 14px",
                height: 48,
                borderRadius: 12,
                background: "var(--bg-subtle, #f8fafc)",
                border: fieldErrors.pin ? "1.5px solid #ef4444" : "1.5px solid var(--border-subtle, #e2e8f0)",
                transition: "border-color 0.2s ease",
              }}
            >
              <input
                type="password"
                className="checkout-bare-input"
                value={pin}
                onChange={(e) => handlePinChange(e.target.value)}
                placeholder="•••••"
                maxLength={5}
                disabled={localSubmitting || isProcessing}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: "1.15rem",
                  fontWeight: 700,
                  color: "var(--text-main)",
                  letterSpacing: "0.25em",
                }}
              />
              <span style={{ fontSize: "0.72rem", color: "var(--text-muted, #64748b)", flexShrink: 0, whiteSpace: "nowrap", marginLeft: 8 }}>
                5 digits
              </span>
            </div>
            {fieldErrors.pin && (
              <span style={{ fontSize: "0.75rem", color: "#ef4444", marginTop: "4px", display: "block" }}>
                {fieldErrors.pin}
              </span>
            )}
          </div>

          {/* Pay Button */}
          <button
            type="submit"
            disabled={localSubmitting || isProcessing}
            style={{
              height: 50,
              width: "100%",
              borderRadius: 14,
              background: "#E2136E",
              color: "#ffffff",
              border: "none",
              fontSize: "0.96rem",
              fontWeight: 800,
              cursor: localSubmitting || isProcessing ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              boxShadow: "0 6px 20px rgba(226, 19, 110, 0.35)",
              marginTop: "8px",
              transition: "all 0.2s ease",
            }}
          >
            {localSubmitting || isProcessing ? (
              <span>Processing bKash Payment...</span>
            ) : (
              <>
                <img src="/images/bkash-logo.png" alt="" style={{ height: 22, width: "auto", filter: "brightness(0) invert(1)" }} />
                <span>Confirm ৳{amount} Payment</span>
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "16px", fontSize: "0.75rem", color: "var(--text-muted, #64748b)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ verticalAlign: "-1px" }}><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>100% Encrypted MFS Transfer · Varsity Chaka Peer Fuel Split</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Dedicated Cash on Commute Payment Section
 */
function CashPaymentSection({
  amount,
  bookingInfo,
  rideInfo,
  onSelectCash,
  isProcessing,
  errorMsg,
}) {
  const isAwaiting = bookingInfo?.payment_status === "awaiting_cash_confirmation";
  const isPaid = bookingInfo?.payment_status === "paid";
  const riderName =
    bookingInfo?.ride?.rider?.full_name ||
    rideInfo?.rider?.full_name ||
    bookingInfo?.rider_name ||
    "Varsity Captain";
  const riderPhone =
    bookingInfo?.ride?.rider?.phone ||
    rideInfo?.rider?.phone ||
    bookingInfo?.rider_phone ||
    "";
  const origin =
    bookingInfo?.ride?.origin ||
    rideInfo?.origin ||
    bookingInfo?.origin ||
    "Pickup Point";
  const destination =
    bookingInfo?.ride?.destination ||
    rideInfo?.destination ||
    bookingInfo?.destination ||
    "Campus Destination";
  const corridor =
    bookingInfo?.ride?.corridor ||
    rideInfo?.corridor ||
    bookingInfo?.corridor ||
    "Campus Corridor";

  return (
    <div
      style={{
        maxWidth: 480,
        margin: "0 auto",
        background: "var(--bg-card, #ffffff)",
        borderRadius: 18,
        border: "1px solid var(--border-subtle, #e2e8f0)",
        padding: "24px 28px",
        boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.06)",
        animation: "checkoutFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 18,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: "rgba(22, 163, 106, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CashIcon size={24} color="#16A36A" />
          </div>
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: "1.05rem",
                fontWeight: 700,
                color: "var(--text-main)",
                fontFamily: "Inter, sans-serif",
              }}
            >
              Cash on Commute
            </h3>
            <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              Physical fuel split handover
            </span>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div
            style={{
              fontSize: "0.68rem",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Amount Payable
          </div>
          <div
            style={{
              fontSize: "1.45rem",
              fontWeight: 800,
              color: "#16A36A",
              lineHeight: 1.1,
            }}
          >
            ৳{amount}{" "}
            <span style={{ fontSize: "0.78rem", fontWeight: 600 }}>BDT</span>
          </div>
        </div>
      </div>

      {/* Booking Context Summary */}
      <div
        style={{
          background: "var(--bg-subtle, #f8fafc)",
          border: "1px solid var(--border-subtle, #e2e8f0)",
          borderRadius: 12,
          padding: "12px 16px",
          marginBottom: 18,
          fontSize: "0.82rem",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Campus Corridor:</span>
          <strong style={{ color: "var(--text-main)" }}>{corridor}</strong>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Route:</span>
          <strong style={{ color: "var(--text-main)" }}>
            {origin} &rarr; {destination}
          </strong>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--text-muted)" }}>Assigned Rider:</span>
          <strong style={{ color: "var(--text-main)" }}>{riderName}</strong>
        </div>
        {riderPhone && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--text-muted)" }}>Rider Phone:</span>
            <strong style={{ color: "#0284c7" }}>{riderPhone}</strong>
          </div>
        )}
        {bookingInfo?.id && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "1px dashed var(--border-subtle, #e2e8f0)",
              paddingTop: 6,
              marginTop: 2,
            }}
          >
            <span style={{ color: "var(--text-muted)" }}>Booking ID:</span>
            <span
              style={{
                fontFamily: "monospace",
                fontWeight: 600,
                color: "var(--text-main)",
              }}
            >
              #{bookingInfo.id}
            </span>
          </div>
        )}
      </div>

      {errorMsg && (
        <div
          style={{
            background: "rgba(239, 68, 68, 0.12)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            color: "#EF4444",
            padding: "10px 14px",
            borderRadius: 10,
            fontSize: "0.82rem",
            marginBottom: 16,
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* State A: Paid / Confirmed */}
      {isPaid ? (
        <div
          style={{
            background: "rgba(22, 163, 106, 0.08)",
            border: "1px solid rgba(22, 163, 106, 0.25)",
            borderRadius: 12,
            padding: "18px 16px",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "#16A36A",
              fontWeight: 700,
              fontSize: "0.95rem",
              marginBottom: 4,
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Cash Paid & Confirmed
          </div>
          <p
            style={{
              margin: "6px 0 14px",
              fontSize: "0.82rem",
              color: "var(--text-main)",
              lineHeight: 1.45,
            }}
          >
            Physical cash receipt of <strong>৳{amount} BDT</strong> was
            acknowledged and confirmed by your rider, <strong>{riderName}</strong>
            {bookingInfo?.cash_confirmed_at
              ? ` on ${new Date(
                  bookingInfo.cash_confirmed_at
                ).toLocaleDateString([], {
                  month: "short",
                  day: "numeric",
                })} at ${new Date(
                  bookingInfo.cash_confirmed_at
                ).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`
              : ""}
            .
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <a
              href="#/my-bookings"
              className="btn btn-primary btn-sm"
              style={{
                textDecoration: "none",
                fontSize: "13px",
                fontWeight: 600,
                padding: "8px 20px",
                borderRadius: 8,
              }}
            >
              Back to My Bookings
            </a>
          </div>
        </div>
      ) : isAwaiting ? (
        /* State B: Awaiting Cash Confirmation */
        <div>
          <div
            style={{
              background: "rgba(217, 119, 6, 0.08)",
              border: "1px solid rgba(217, 119, 6, 0.25)",
              borderRadius: 12,
              padding: "16px",
              marginBottom: 16,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                color: "#D97706",
                fontWeight: 700,
                fontSize: "0.92rem",
                marginBottom: 6,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#D97706",
                  display: "inline-block",
                }}
              ></span>
              Awaiting Cash Confirmation
            </div>
            <p
              style={{
                margin: "0 0 10px",
                fontSize: "0.82rem",
                color: "var(--text-main)",
                lineHeight: 1.5,
              }}
            >
              Please hand the exact fuel contribution amount (
              <strong>৳{amount} BDT</strong>) to your rider,{" "}
              <strong>{riderName}</strong>, upon reaching your destination.
            </p>
            <div
              style={{
                fontSize: "0.78rem",
                color: "#B45309",
                background: "rgba(217, 119, 6, 0.06)",
                padding: "8px 12px",
                borderRadius: 8,
                lineHeight: 1.45,
              }}
            >
              • Your payment will be confirmed once the rider presses{" "}
              <strong>Cash Received</strong> on their device.
              <br />
              • Real-time updates active. The trip and payment will reflect here
              automatically.
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <a
              href="#/my-bookings"
              className="btn btn-outline btn-sm"
              style={{
                textDecoration: "none",
                fontSize: "13px",
                fontWeight: 600,
                padding: "8px 18px",
                borderRadius: 8,
              }}
            >
              Return to My Bookings
            </a>
          </div>
        </div>
      ) : (
        /* State C: Unpaid, passenger selects Cash */
        <div>
          {/* Explicit Instruction Box */}
          <div
            style={{
              background: "rgba(85, 180, 240, 0.08)",
              border: "1px solid rgba(85, 180, 240, 0.2)",
              borderRadius: 12,
              padding: "16px",
              marginBottom: 18,
            }}
          >
            <div
              style={{
                fontSize: "0.85rem",
                color: "var(--text-main)",
                lineHeight: 1.5,
              }}
            >
              <strong>Notice:</strong> Please hand the exact fuel contribution
              amount to your rider. Your payment will be confirmed once the
              rider acknowledges receiving the cash.
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: "0.76rem",
                color: "var(--text-muted)",
                lineHeight: 1.4,
              }}
            >
              * In accordance with campus mobility safety rules, passengers
              cannot self-confirm cash payment. Selecting Cash notifies your
              rider to collect ৳{amount} at destination.
            </div>
          </div>

          <button
            type="button"
            onClick={onSelectCash}
            disabled={isProcessing}
            style={{
              width: "100%",
              padding: "11px 18px",
              borderRadius: 10,
              background: "#16A36A",
              border: "none",
              color: "#ffffff",
              fontSize: "0.92rem",
              fontWeight: 700,
              cursor: isProcessing ? "not-allowed" : "pointer",
              boxShadow: "0 4px 14px rgba(22, 163, 106, 0.25)",
              transition: "all 0.15s ease",
            }}
          >
            {isProcessing
              ? "Selecting Cash Payment..."
              : `Select Cash Payment (৳${amount})`}
          </button>
        </div>
      )}
    </div>
  );
}

function CheckoutApp() {
  const [amount, setAmount] = useState(60);
  const [rideId, setRideId] = useState(null);
  const [rideInfo, setRideInfo] = useState(null);
  const [bookingId, setBookingId] = useState(null);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [paymentResult, setPaymentResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("bkash"); // 'bkash', 'cash', or 'card'
  const [reviewRating, setReviewRating] = useState(3);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    const el = document.documentElement;
    return el.getAttribute("data-theme") === "dark" || el.classList.contains("dark");
  });

  useEffect(() => {
    const syncTheme = () => {
      const el = document.documentElement;
      setIsDark(el.getAttribute("data-theme") === "dark" || el.classList.contains("dark"));
    };
    window.addEventListener("themeChanged", syncTheme);
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    return () => {
      window.removeEventListener("themeChanged", syncTheme);
      observer.disconnect();
    };
  }, []);

  const user = getUser() || { full_name: "Student Commuter", email: "student@diu.edu.bd" };

  useEffect(() => {
    // Parse query params from hash (e.g. #/checkout?booking_id=1&ride_id=1&amount=60)
    const hash = window.location.hash || "";
    const queryPart = hash.split("?")[1];
    if (queryPart) {
      const params = new URLSearchParams(queryPart);
      const amt = parseInt(params.get("amount") || "60", 10);
      const rId = params.get("ride_id") ? parseInt(params.get("ride_id"), 10) : null;
      const bId = params.get("booking_id") ? parseInt(params.get("booking_id"), 10) : null;
      const initialPayStatus = params.get("payment_status") || "unpaid";
      const initialPayMethod = params.get("payment_method") || params.get("method") || "";

      if (amt > 0) setAmount(amt);
      if (bId) {
        setBookingId(bId);
        // Pre-populate preliminary info from URL params
        setBookingInfo({
          id: bId,
          ride_id: rId,
          payment_status: initialPayStatus,
          payment_method: initialPayMethod,
          payment_amount: amt,
          rider_name: params.get("rider_name") || "",
          rider_phone: params.get("rider_phone") || "",
          origin: params.get("origin") || "",
          destination: params.get("destination") || "",
          corridor: params.get("corridor") || "",
          status: params.get("booking_status") || "confirmed",
        });

        if (initialPayMethod === "cash" || initialPayStatus === "awaiting_cash_confirmation") {
          setSelectedMethod("cash");
        }

        // Fetch fresh booking dossier from backend
        fetchWithAuth(`/api/v1/ride-requests/${bId}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data) {
              setBookingInfo(data);
              if (data.payment_amount) setAmount(data.payment_amount);
              if (data.ride) setRideInfo(data.ride);
              if (data.payment_method === "cash" || data.payment_status === "awaiting_cash_confirmation") {
                setSelectedMethod("cash");
              }
            }
          })
          .catch(() => {});
      }

      if (rId) {
        setRideId(rId);
        // Fetch ride details if available
        fetchWithAuth(`/api/v1/rides/${rId}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (data) setRideInfo(data);
          })
          .catch(() => {});
      }
    }
  }, []);

  // Real-time polling when awaiting cash confirmation
  useEffect(() => {
    const activeBId = bookingId || bookingInfo?.id;
    if (!activeBId || bookingInfo?.payment_status !== "awaiting_cash_confirmation") return;

    const interval = setInterval(async () => {
      try {
        const res = await fetchWithAuth(`/api/v1/ride-requests/${activeBId}`);
        if (res.ok) {
          const fresh = await res.json();
          if (
            fresh.payment_status !== bookingInfo.payment_status ||
            fresh.status !== bookingInfo.status
          ) {
            setBookingInfo(fresh);
          }
        }
      } catch (e) {}
    }, 3000);

    return () => clearInterval(interval);
  }, [bookingId, bookingInfo?.id, bookingInfo?.payment_status, bookingInfo?.status]);

  const handleSelectCash = async () => {
    setErrorMsg("");
    setIsProcessing(true);
    try {
      const activeBId = bookingId || bookingInfo?.id;
      if (!activeBId) {
        throw new Error(
          "No booking reference found to link cash payment. Please select a booking from My Bookings."
        );
      }

      const res = await fetchWithAuth(`/api/v1/ride-requests/${activeBId}/select-cash`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount_bdt: amount }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to select cash payment.");
      }

      setBookingInfo(data);
      return data;
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePay = async (details) => {
    setErrorMsg("");
    setIsProcessing(true);
    try {
      const isBkash =
        details.method === "bkash" ||
        details.brand === "bKash" ||
        details.number?.startsWith("01") ||
        details.account?.startsWith("01") ||
        details.card?.theme === "bkash" ||
        details.card?.brand === "bKash";

      const accountNumber =
        details.account ||
        details.number ||
        details.card?.last4 ||
        "01710000000";

      const payload = {
        amount_bdt: amount,
        method: isBkash ? "bkash" : "bank_card",
        account_or_card: accountNumber,
        payer_name: details.name || user.full_name || "Student Commuter",
        cvc_or_pin: details.pin || details.cvc || "12345",
        expiry: isBkash ? "MFS" : (details.expiry || "12/28"),
        ride_id: rideId || bookingInfo?.ride_id,
        booking_id: bookingId || bookingInfo?.id,
        notes:
          `Peer fuel fare-sharing for ${rideInfo?.corridor || bookingInfo?.ride?.corridor || "campus commute"}` +
          (details.verification_code ? ` (OTP: ${details.verification_code})` : ""),
      };

      const res = await fetchWithAuth("/api/v1/payments/process", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Payment failed. Please verify your credentials.");
      }

      setPaymentResult(data);
      // Refresh booking info if bookingId present
      if (bookingId || bookingInfo?.id) {
        fetchWithAuth(`/api/v1/ride-requests/${bookingId || bookingInfo?.id}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((b) => {
            if (b) setBookingInfo(b);
          })
          .catch(() => {});
      }

      return data;
    } catch (err) {
      setErrorMsg(err.message);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ maxWidth: 1080, margin: "0 auto", padding: "1.5rem 1rem 3.5rem" }}>
      {/* CSS Animation Keyframes for smooth transitions */}
      <style>{`
        @keyframes checkoutFadeIn {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .checkout-tab-btn {
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .checkout-tab-btn:hover {
          transform: translateY(-2px);
        }
        .checkout-bkash-logo-dark {
          display: none;
        }
        .checkout-bkash-logo-light {
          display: inline-block;
        }
        [data-theme="dark"] .checkout-bkash-logo-light,
        html.dark .checkout-bkash-logo-light,
        body.dark .checkout-bkash-logo-light {
          display: none;
        }
        [data-theme="dark"] .checkout-bkash-logo-dark,
        html.dark .checkout-bkash-logo-dark,
        body.dark .checkout-bkash-logo-dark {
          display: inline-flex;
        }
        .checkout-bare-input,
        [data-theme="dark"] .checkout-bare-input,
        html.dark .checkout-bare-input,
        body.dark .checkout-bare-input {
          background: transparent !important;
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
          color: var(--text-main, #0f172a) !important;
        }
        [data-theme="dark"] .checkout-bkash-field-box,
        html.dark .checkout-bkash-field-box,
        body.dark .checkout-bkash-field-box {
          background: var(--bg-subtle, #1c202a) !important;
        }
        [data-theme="dark"] .checkout-tab-btn.is-active,
        html.dark .checkout-tab-btn.is-active,
        body.dark .checkout-tab-btn.is-active {
          background: var(--bg-subtle, #1c202a) !important;
        }
        [data-theme="dark"] .checkout-tab-btn:not(.is-active),
        html.dark .checkout-tab-btn:not(.is-active),
        body.dark .checkout-tab-btn:not(.is-active) {
          background: var(--bg-card, #151820) !important;
        }
      `}</style>

      {/* Header Breadcrumb */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: 700, margin: 0, color: "var(--text-main, #172B4D)", lineHeight: 1.2 }}>
            Payment Gateway
          </h1>
        </div>

        <div style={{ display: "flex", gap: "0.5rem" }}>
          <a href="#/my-bookings" className="btn btn-outline btn-sm" style={{ textDecoration: "none" }}>
            My Bookings
          </a>
          <a href="#/my-contributions" className="btn btn-outline btn-sm" style={{ textDecoration: "none" }}>
            My Contributions
          </a>
        </div>
      </div>

      {/* Reduced & Centered Ride Summary Card */}
      {rideInfo && (
        <div
          style={{
            width: "100%",
            maxWidth: 520,
            margin: "0 auto 1.5rem",
            padding: "16px 20px",
            boxSizing: "border-box",
            overflow: "hidden",
            borderRadius: 16,
            border: "1px solid var(--border-subtle, #e2e8f0)",
            borderLeft: "4px solid #38b6ff",
            background: "var(--bg-surface, #ffffff)",
            boxShadow: "0 8px 24px -6px rgba(0, 0, 0, 0.04)",
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px 18px",
            textAlign: "left",
          }}
        >
          <div style={{ minWidth: 0, flex: "1 1 240px" }}>
            <div
              style={{
                fontSize: "0.68rem",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: "#0284c7",
                fontWeight: 700,
                marginBottom: "4px",
              }}
            >
              Reserved Trip
            </div>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "var(--text-main)",
                lineHeight: 1.35,
                overflowWrap: "anywhere",
              }}
              title={`${rideInfo.origin} → ${rideInfo.destination}`}
            >
              {rideInfo.origin} &rarr; {rideInfo.destination}
            </div>
            <div
              style={{
                fontSize: "0.78rem",
                color: "var(--text-light)",
                marginTop: "4px",
                overflowWrap: "anywhere",
              }}
            >
              Rider: <strong style={{ color: "var(--text-main)" }}>{rideInfo.rider?.full_name || "Varsity Captain"}</strong>
            </div>
          </div>

          <div style={{ textAlign: "right", flexShrink: 0, marginLeft: "auto" }}>
            <div style={{ fontSize: "0.66rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
              Trip Fare
            </div>
            <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-main, #0f172a)", lineHeight: 1.15, fontVariantNumeric: "tabular-nums" }}>
              ৳{amount}
            </div>
            <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: "3px", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
              95% Rider (৳{(Number(amount || 0) * 0.95).toFixed(2)}) · 5% Platform (৳{(Number(amount || 0) * 0.05).toFixed(2)})
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div style={{ padding: "0.85rem 1.25rem", borderRadius: 12, background: "rgba(239, 68, 68, 0.12)", color: "#ef4444", fontWeight: 600, marginBottom: "1.25rem", border: "1px solid rgba(239, 68, 68, 0.25)" }}>
          {errorMsg}
        </div>
      )}

      {paymentResult ? (
        <div className="card" style={{ padding: "2.5rem 2rem", textAlign: "center", maxWidth: 580, margin: "0 auto", borderRadius: 20 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(16, 185, 129, 0.15)", color: "#10b981", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <h2 style={{ fontSize: "1.65rem", fontWeight: 800, color: "var(--text-main)", margin: "0 0 0.5rem" }}>
            Payment Successful!
          </h2>
          <p style={{ color: "var(--text-light)", fontSize: "0.92rem", marginBottom: "1.5rem" }}>
            {paymentResult.message}
          </p>

          <div style={{ background: "var(--bg-surface)", borderRadius: 14, padding: "1.25rem 1.5rem", textAlign: "left", marginBottom: "1.75rem", border: "1px solid var(--border-subtle)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Transaction ID</span>
              <span style={{ fontWeight: 700, fontFamily: "monospace", color: paymentResult.card_brand === "bKash" ? "#E2136E" : "#38b6ff" }}>{paymentResult.trx_id}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Amount Paid</span>
              <span style={{ fontWeight: 800, color: "var(--text-main)" }}>৳{paymentResult.amount_bdt} BDT</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.6rem" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Payment Method</span>
              <span style={{ fontWeight: 700, color: paymentResult.card_brand === "bKash" ? "#E2136E" : "#38b6ff" }}>
                {paymentResult.card_brand} ({paymentResult.account_mask})
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Payer Name</span>
              <span style={{ fontWeight: 600 }}>{paymentResult.payer_name}</span>
            </div>
          </div>

          {/* Rider Trip Review & Rating via PeekRating */}
          <div
            style={{
              background: "var(--bg-surface)",
              borderRadius: 14,
              padding: "1.5rem",
              marginBottom: "1.75rem",
              border: "1.5px solid var(--border-subtle)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.65rem",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--text-main)", marginBottom: "0.25rem" }}>
                Rate Your Ride Experience
              </div>
              <p style={{ fontSize: "0.84rem", color: "var(--text-light)", margin: 0 }}>
                How was your campus trip with {rideInfo?.rider?.full_name || "the Captain"}?
              </p>
            </div>

            <PeekRating
              defaultValue={3}
              count={5}
              shape="star"
              labels={['Poor', 'Fair', 'Good', 'Great', 'Superb']}
              activeColor="#f5b400"
              idleColor="#52525b"
              tipColor="#27272a"
              tipTextColor="#f5f5f5"
              size={40}
              lift={8}
              magnify={1.15}
              riseDuration={320}
              popScale={1.3}
              showTip
              allowClear
              onChange={value => {
                setReviewRating(value);
              }}
              showLabels
              readOnly={reviewSubmitted}
            />

            {!reviewSubmitted ? (
              <button
                type="button"
                onClick={() => {
                  setReviewSubmitted(true);
                  if (window.showToast) {
                    window.showToast("Thank you! Your rating has been submitted.", "success");
                  }
                }}
                className="btn btn-outline btn-sm"
                style={{
                  marginTop: "0.4rem",
                  padding: "0.4rem 1.25rem",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  color: "#f5b400",
                  borderColor: "rgba(245, 180, 0, 0.4)",
                  borderRadius: "999px",
                }}
              >
                Submit Rating
              </button>
            ) : (
              <div
                style={{
                  fontSize: "0.85rem",
                  color: "#10b981",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  marginTop: "0.25rem",
                  padding: "0.25rem 0.75rem",
                  borderRadius: "999px",
                  background: "rgba(16, 185, 129, 0.12)",
                }}
              >
                <span>Rating recorded ({reviewRating} / 5)</span>
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <a href="#/my-bookings" className="btn btn-primary" style={{ padding: "0.75rem 1.5rem", textDecoration: "none" }}>
              Return to Bookings
            </a>
            <button
              onClick={() => {
                setPaymentResult(null);
              }}
              className="btn btn-outline"
              style={{ padding: "0.75rem 1.5rem" }}
            >
              Make Another Payment
            </button>
          </div>
        </div>
      ) : (
        <div>
          {/* ========================================================
              CLEAN PAYMENT METHOD SWITCHER (bKash, Cash, Card)
              ======================================================== */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "14px",
              marginBottom: "2rem",
              flexWrap: "wrap",
            }}
          >
            {/* bKash Option Button */}
            <button
              type="button"
              onClick={() => {
                setSelectedMethod("bkash");
                setErrorMsg("");
              }}
              className={`checkout-tab-btn${selectedMethod === "bkash" ? " is-active" : ""}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 22px",
                borderRadius: "14px",
                background: selectedMethod === "bkash" ? "#ffffff" : "rgba(226, 19, 110, 0.04)",
                border: selectedMethod === "bkash" ? "2px solid #E2136E" : "1.5px solid var(--border-subtle)",
                boxShadow: selectedMethod === "bkash" ? "0 4px 18px rgba(226, 19, 110, 0.22)" : "none",
                cursor: "pointer",
                fontWeight: 700,
                fontSize: "0.96rem",
                color: selectedMethod === "bkash" ? "#E2136E" : "var(--text-main)",
              }}
            >
              <BkashLogo height={24} />
            </button>

            {/* Cash Option Button */}
            <button
              type="button"
              onClick={() => {
                setSelectedMethod("cash");
                setErrorMsg("");
              }}
              className={`checkout-tab-btn${selectedMethod === "cash" ? " is-active" : ""}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 24px",
                borderRadius: "14px",
                background: selectedMethod === "cash" ? "#ffffff" : "rgba(22, 163, 106, 0.04)",
                border: selectedMethod === "cash" ? "2px solid #16A36A" : "1.5px solid var(--border-subtle)",
                boxShadow: selectedMethod === "cash" ? "0 4px 18px rgba(22, 163, 106, 0.22)" : "none",
                cursor: "pointer",
                fontWeight: 700,
                fontSize: "0.96rem",
                color: selectedMethod === "cash" ? "#16A36A" : "var(--text-main)",
              }}
            >
              <CashIcon size={22} color={selectedMethod === "cash" ? "#16A36A" : "#64748b"} />
              <span>Cash</span>
            </button>

            {/* Card Option Button */}
            <button
              type="button"
              onClick={() => {
                setSelectedMethod("card");
                setErrorMsg("");
              }}
              className={`checkout-tab-btn${selectedMethod === "card" ? " is-active" : ""}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                padding: "10px 26px",
                borderRadius: "14px",
                background: selectedMethod === "card" ? "#ffffff" : "rgba(56, 182, 255, 0.04)",
                border: selectedMethod === "card" ? "2px solid #38b6ff" : "1.5px solid var(--border-subtle)",
                boxShadow: selectedMethod === "card" ? "0 4px 18px rgba(56, 182, 255, 0.22)" : "none",
                cursor: "pointer",
                fontWeight: 700,
                fontSize: "0.96rem",
                color: selectedMethod === "card" ? "#0284c7" : "var(--text-main)",
              }}
            >
              <CardIcon size={22} color={selectedMethod === "card" ? "#0284c7" : "#64748b"} />
              <span>Card</span>
            </button>
          </div>

          {/* ========================================================
              ACTIVE PAYMENT INTERFACE (Animated on toggle)
              - If Cash: dedicated Cash on Commute with instructions
              - If bKash: dedicated bKash payment portal with bKash logo
              - If Card: interactive 3D Liquid Glass card animation
              ======================================================== */}
          {/* Transparent Gateway Fee Breakdown (Cash ৳0 vs bKash/SSLCommerz 2%) */}
          {(() => {
            const gatewayFee = selectedMethod === "cash" ? 0 : Math.max(1, Math.round(Number(amount || 0) * 0.02));
            const totalPayable = Number(amount || 0) + gatewayFee;
            const methodName = selectedMethod === "bkash" ? "bKash" : selectedMethod === "card" ? "SSLCommerz / Card" : "Cash";
            return (
              <>
                <div
                  style={{
                    maxWidth: "460px",
                    margin: "0 auto 1.25rem",
                    padding: "0.75rem 1rem",
                    borderRadius: "12px",
                    background: "var(--bg-surface, #ffffff)",
                    border: "1px solid var(--border-subtle, #e2e8f0)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "0.5rem",
                    fontSize: "0.82rem",
                    color: "var(--text-main, #0f172a)",
                  }}
                >
                  <span>Base Fare: <strong>৳{amount}</strong></span>
                  <span>
                    {methodName} Fee:{" "}
                    <strong style={{ color: gatewayFee === 0 ? "#16A36A" : "#E2136E" }}>
                      {gatewayFee === 0 ? "৳0 (Free)" : `৳${gatewayFee} (2%)`}
                    </strong>
                  </span>
                  <span>Total: <strong>৳{totalPayable}</strong></span>
                </div>

                {selectedMethod === "cash" ? (
                  <CashPaymentSection
                    amount={totalPayable}
                    bookingInfo={bookingInfo}
                    rideInfo={rideInfo}
                    onSelectCash={handleSelectCash}
                    isProcessing={isProcessing}
                    errorMsg={errorMsg}
                  />
                ) : selectedMethod === "bkash" ? (
                  <BkashPaymentSection
                    amount={totalPayable}
                    rideInfo={rideInfo}
                    user={user}
                    onPay={handlePay}
                    isProcessing={isProcessing}
                  />
                ) : (
                  <div
                    style={{
                      animation: "checkoutFadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <LiquidCheckout
                        amount={totalPayable}
                        currency="BDT"
                        locale="bn-BD"
                        merchant="Varsity Chaka Peer Mobility"
                        tone={isDark ? "dark" : "light"}
                        note={`Base Fare ৳${amount} + 2% SSLCommerz gateway fee (৳${gatewayFee})`}
                        onPay={handlePay}
                      />
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}

let checkoutRoot = null;

export function renderCheckoutPage() {
  return `<div id="checkout-root"></div>`;
}

export function initCheckoutEvents() {
  const container = document.getElementById("checkout-root");
  if (!container) return;

  // Unmount existing root if any to prevent detached DOM container bugs during SPA navigation
  if (checkoutRoot) {
    try {
      checkoutRoot.unmount();
    } catch (e) {
      // ignore
    }
    checkoutRoot = null;
  }

  checkoutRoot = createRoot(container);
  checkoutRoot.render(<CheckoutApp />);
}
