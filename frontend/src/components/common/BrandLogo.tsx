import React, { useState, useEffect } from "react";
import { apiFetch } from "../../utils/api";
import {
  getBrandLogoUrl,
  getBrandName,
  setCachedBranding,
} from "../../utils/branding.js";

export interface BrandLogoProps {
  size?: "sm" | "md" | "lg" | "xl" | number;
  showText?: boolean;
  className?: string;
  universityLogo?: string | null;
  universityName?: string | null;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = "md",
  showText = true,
  className = "",
  universityLogo = null,
  universityName = null,
  onClick,
}) => {
  const [logoUrl, setLogoUrl] = useState<string>(getBrandLogoUrl());
  const [platformName, setPlatformName] = useState<string>(getBrandName());

  useEffect(() => {
    let isMounted = true;

    const fetchBranding = async () => {
      try {
        const res = await apiFetch("/api/v1/platform/branding");
        if (res.ok && res.data && isMounted) {
          const url = res.data.platform_logo_url || "/images/varsity-chaka-logo.svg";
          const name = res.data.platform_name || "Varsity Chaka";
          setLogoUrl(url);
          setPlatformName(name);
          setCachedBranding(res.data);
        }
      } catch (e) {
        // Fallback to cached default
      }
    };

    fetchBranding();

    const handleBrandingUpdated = (e: any) => {
      if (e.detail?.platform_logo_url) {
        setLogoUrl(e.detail.platform_logo_url);
      }
      if (e.detail?.platform_name) {
        setPlatformName(e.detail.platform_name);
      }
    };

    window.addEventListener("varsity:branding-updated", handleBrandingUpdated);
    return () => {
      isMounted = false;
      window.removeEventListener("varsity:branding-updated", handleBrandingUpdated);
    };
  }, []);

  // Determine size dimensions (Generous, prominent display with object-fit: contain)
  let pixelHeight = 72;
  let pixelWidth = 140;
  if (typeof size === "number") {
    pixelHeight = size;
    pixelWidth = size * 2.2;
  } else {
    switch (size) {
      case "sm":
        pixelHeight = 36;
        pixelWidth = 90;
        break;
      case "md":
        pixelHeight = 130;
        pixelWidth = 180;
        break;
      case "lg":
        pixelHeight = 130;
        pixelWidth = 180;
        break;
      case "xl":
        pixelHeight = 135;
        pixelWidth = 300;
        break;
    }
  }

  return (
    <div
      className={`brand-dynamic-logo-container ${className}`}
      onClick={onClick}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.4rem",
        cursor: onClick ? "pointer" : "default",
      }}
      role="banner"
      aria-label={platformName}
    >
      <div
        className="brand-logo-image-wrap"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          maxWidth: `var(--auth-logo-max-width, ${pixelWidth}px)`,
          height: `var(--auth-logo-height, ${pixelHeight}px)`,
        }}
      >
        <img
          src={logoUrl}
          alt={platformName}
          className="brand-dynamic-logo-img"
          data-brand-logo-img="true"
          style={{
            maxHeight: "100%",
            maxWidth: "100%",
            width: "auto",
            height: "auto",
            objectFit: "contain",
          }}
          onError={(e) => {
            // Graceful fallback to default logo
            (e.target as HTMLImageElement).src = "/images/varsity-chaka-logo.svg";
          }}
        />
      </div>

      {/* University Co-Branding Badge (Shown only in university-specific context) */}
      {universityLogo && (
        <div
          className="university-cobrand-tag"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.35rem",
            background: "rgba(241, 245, 249, 0.8)",
            padding: "2px 8px",
            borderRadius: "9999px",
            fontSize: "0.72rem",
            color: "#475569",
            fontWeight: 600,
            border: "1px solid #e2e8f0",
          }}
        >
          <img
            src={universityLogo}
            alt={universityName || "University"}
            style={{ width: "16px", height: "16px", objectFit: "contain" }}
          />
          <span>{universityName || "Campus Partner"}</span>
        </div>
      )}
    </div>
  );
};

export default BrandLogo;
