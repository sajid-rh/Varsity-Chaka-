import React, { useState, useRef, useEffect } from "react";

export interface PeekRatingProps {
  defaultValue?: number;
  value?: number;
  count?: number;
  shape?: "star" | "heart" | "circle";
  labels?: string[];
  activeColor?: string;
  idleColor?: string;
  tipColor?: string;
  tipTextColor?: string;
  size?: number;
  lift?: number;
  magnify?: number;
  riseDuration?: number;
  popScale?: number;
  showTip?: boolean;
  allowClear?: boolean;
  onChange?: (value: number) => void;
  showLabels?: boolean;
  readOnly?: boolean;
  className?: string;
}

export const PeekRating: React.FC<PeekRatingProps> = ({
  defaultValue = 3,
  value: controlledValue,
  count = 5,
  shape = "star",
  labels = ["Poor", "Fair", "Good", "Great", "Superb"],
  activeColor = "#f5b400",
  idleColor = "#52525b",
  tipColor = "#27272a",
  tipTextColor = "#f5f5f5",
  size = 40,
  lift = 8,
  magnify = 1.15,
  riseDuration = 320,
  popScale = 1.3,
  showTip = true,
  allowClear = true,
  onChange,
  showLabels = true,
  readOnly = false,
  className = "",
}) => {
  const [rating, setRating] = useState<number>(
    controlledValue !== undefined ? controlledValue : defaultValue
  );
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [poppingIndex, setPoppingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (controlledValue !== undefined) {
      setRating(controlledValue);
    }
  }, [controlledValue]);

  const activeValue = hoverIndex !== null ? hoverIndex + 1 : rating;

  const handleClick = (index: number) => {
    if (readOnly) return;
    const selected = index + 1;
    let nextValue = selected;
    if (allowClear && rating === selected) {
      nextValue = 0;
    }
    setRating(nextValue);
    setPoppingIndex(index);
    setTimeout(() => {
      setPoppingIndex(null);
    }, riseDuration);

    if (onChange) {
      onChange(nextValue);
    }
  };

  const renderShape = (filled: boolean, isPop: boolean) => {
    const color = filled ? activeColor : idleColor;
    if (shape === "heart") {
      return (
        <svg
          viewBox="0 0 24 24"
          width={size}
          height={size}
          fill={filled ? color : "none"}
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: `fill ${riseDuration * 0.6}ms ease, stroke ${riseDuration * 0.6}ms ease` }}
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    }
    if (shape === "circle") {
      return (
        <svg
          viewBox="0 0 24 24"
          width={size}
          height={size}
          fill={filled ? color : "none"}
          stroke={color}
          strokeWidth="2.5"
          style={{ transition: `fill ${riseDuration * 0.6}ms ease, stroke ${riseDuration * 0.6}ms ease` }}
        >
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    }
    // Star shape (default)
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill={filled ? color : "none"}
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ transition: `fill ${riseDuration * 0.6}ms ease, stroke ${riseDuration * 0.6}ms ease` }}
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    );
  };

  const getActiveLabel = () => {
    if (!labels || labels.length === 0) return null;
    if (activeValue > 0 && activeValue <= labels.length) {
      return labels[activeValue - 1];
    }
    return "";
  };

  return (
    <div
      className={`peek-rating-container ${className}`}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        userSelect: "none",
        position: "relative",
      }}
      onMouseLeave={() => {
        if (!readOnly) setHoverIndex(null);
      }}
    >
      {/* Interactive Rating Wave Row */}
      <div
        className="peek-rating-stars-row"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          position: "relative",
          padding: `${lift + 4}px 4px 4px 4px`,
        }}
        role="radiogroup"
        aria-label="Rating"
      >
        {Array.from({ length: count }).map((_, idx) => {
          const isFilled = idx < activeValue;
          const isHovered = hoverIndex === idx;
          const isNeighbor = hoverIndex !== null && Math.abs(hoverIndex - idx) === 1;
          const isPop = poppingIndex === idx;

          // Tactile Wave physics: peak at hovered item, decaying at neighbors
          let translateY = 0;
          let scale = 1;

          if (!readOnly && hoverIndex !== null) {
            if (isHovered) {
              translateY = -lift;
              scale = magnify;
            } else if (isNeighbor) {
              translateY = -lift * 0.45;
              scale = 1 + (magnify - 1) * 0.45;
            }
          }

          if (isPop) {
            scale = popScale;
          }

          return (
            <div
              key={idx}
              style={{
                position: "relative",
                display: "inline-flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {/* Floating Tooltip Pill */}
              {showTip && !readOnly && isHovered && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "100%",
                    marginBottom: `${lift + 6}px`,
                    backgroundColor: tipColor,
                    color: tipTextColor,
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    padding: "3px 8px",
                    borderRadius: "6px",
                    whiteSpace: "nowrap",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
                    pointerEvents: "none",
                    animation: `peekTipHop ${riseDuration}ms cubic-bezier(0.34, 1.56, 0.64, 1)`,
                    zIndex: 10,
                  }}
                >
                  {labels && labels[idx] ? labels[idx] : idx + 1}
                  {/* Tooltip arrow */}
                  <div
                    style={{
                      position: "absolute",
                      top: "100%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: 0,
                      height: 0,
                      borderLeft: "4px solid transparent",
                      borderRight: "4px solid transparent",
                      borderTop: `4px solid ${tipColor}`,
                    }}
                  />
                </div>
              )}

              {/* Star Button */}
              <button
                type="button"
                role="radio"
                aria-checked={rating === idx + 1}
                aria-label={labels && labels[idx] ? labels[idx] : `Rate ${idx + 1}`}
                onClick={() => handleClick(idx)}
                onMouseEnter={() => {
                  if (!readOnly) setHoverIndex(idx);
                }}
                disabled={readOnly}
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: readOnly ? "default" : "pointer",
                  outline: "none",
                  transform: `translateY(${translateY}px) scale(${scale})`,
                  transition: `transform ${riseDuration}ms cubic-bezier(0.34, 1.56, 0.64, 1)`,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {renderShape(isFilled, isPop)}
              </button>
            </div>
          );
        })}
      </div>

      {/* Label Text Underneath */}
      {showLabels && (
        <div
          style={{
            marginTop: "0.45rem",
            fontSize: "0.88rem",
            fontWeight: 700,
            color: activeValue > 0 ? activeColor : idleColor,
            minHeight: "1.25rem",
            textAlign: "center",
            letterSpacing: "0.02em",
            transition: "color 0.2s ease",
          }}
        >
          {getActiveLabel()}
        </div>
      )}

      {/* Embedded CSS for tooltip hop animation */}
      <style>{`
        @keyframes peekTipHop {
          0% {
            opacity: 0;
            transform: translateY(4px) scale(0.9);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
};

export default PeekRating;
