import React from "react";
import { MotorcycleAnimation } from "./MotorcycleAnimation";

export const MotorcycleScene: React.FC = () => {
  return (
    <div className="campus-scene-root" aria-hidden="true">
      {/* 1. Sky & Sunlight Gradient Backdrop */}
      <div className="campus-sky" />

      {/* 2. Campus Architecture Layer (Clock Tower, Halls & Trees) */}
      <div className="campus-architecture-layer">
        {/* SVG Detailed Campus Architecture with Clock Tower */}
        <svg
          className="campus-buildings-svg"
          viewBox="0 0 1440 600"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Soft Campus Bokeh Filter */}
            <filter id="campusBokeh" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="1.5" />
            </filter>

            {/* Brick Hallway Gradient */}
            <linearGradient id="brickBuilding" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#9a3412" />
              <stop offset="40%" stopColor="#c2410c" />
              <stop offset="100%" stopColor="#7c2d12" />
            </linearGradient>

            {/* Clock Tower Limestone Gradient */}
            <linearGradient id="clockTowerStone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fed7aa" />
              <stop offset="50%" stopColor="#fdba74" />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>

            {/* Lush Tree Foliage Gradient */}
            <radialGradient id="treeGreen" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="45%" stopColor="#22c55e" />
              <stop offset="85%" stopColor="#15803d" />
              <stop offset="100%" stopColor="#14532d" />
            </radialGradient>
          </defs>

          {/* Background Horizon Silhouette */}
          <rect x="0" y="320" width="1440" height="280" fill="url(#brickBuilding)" opacity="0.08" />

          {/* Central University Clock Tower & Academic Hall (Filtered for cinematic depth of field) */}
          <g filter="url(#campusBokeh)" opacity="0.88">
            {/* Left Academic Wing */}
            <rect x="420" y="260" width="180" height="110" fill="url(#brickBuilding)" />
            {/* Left Wing Windows */}
            <g fill="#fef08a" opacity="0.75">
              <rect x="440" y="280" width="16" height="22" rx="2" />
              <rect x="470" y="280" width="16" height="22" rx="2" />
              <rect x="500" y="280" width="16" height="22" rx="2" />
              <rect x="530" y="280" width="16" height="22" rx="2" />
              <rect x="560" y="280" width="16" height="22" rx="2" />
              <rect x="440" y="320" width="16" height="26" rx="2" />
              <rect x="470" y="320" width="16" height="26" rx="2" />
              <rect x="500" y="320" width="16" height="26" rx="2" />
              <rect x="530" y="320" width="16" height="26" rx="2" />
              <rect x="560" y="320" width="16" height="26" rx="2" />
            </g>

            {/* Central Clock Tower */}
            <path
              d="M600 370 L600 210 L610 200 L610 150 L630 130 L630 95 L632 75 L634 95 L634 130 L654 150 L654 200 L664 210 L664 370 Z"
              fill="url(#clockTowerStone)"
              stroke="#ea580c"
              strokeWidth="0.8"
            />
            {/* Spire Needle & Weather Vane */}
            <line x1="632" y1="75" x2="632" y2="45" stroke="#ffffff" strokeWidth="2" />
            <circle cx="632" cy="45" r="3" fill="#fbbf24" />

            {/* Clock Face with Golden Rim */}
            <circle cx="632" cy="180" r="16" fill="#ffffff" stroke="#78350f" strokeWidth="2.5" />
            <circle cx="632" cy="180" r="13" fill="#fefce8" />
            {/* Clock Hands at 10:10 */}
            <line x1="632" y1="180" x2="626" y2="173" stroke="#1e293b" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="632" y1="180" x2="640" y2="175" stroke="#1e293b" strokeWidth="1.4" strokeLinecap="round" />

            {/* Right Academic Wing */}
            <rect x="664" y="260" width="180" height="110" fill="url(#brickBuilding)" />
            <g fill="#fef08a" opacity="0.75">
              <rect x="684" y="280" width="16" height="22" rx="2" />
              <rect x="714" y="280" width="16" height="22" rx="2" />
              <rect x="744" y="280" width="16" height="22" rx="2" />
              <rect x="774" y="280" width="16" height="22" rx="2" />
              <rect x="804" y="280" width="16" height="22" rx="2" />
              <rect x="684" y="320" width="16" height="26" rx="2" />
              <rect x="714" y="320" width="16" height="26" rx="2" />
              <rect x="744" y="320" width="16" height="26" rx="2" />
              <rect x="774" y="320" width="16" height="26" rx="2" />
              <rect x="804" y="320" width="16" height="26" rx="2" />
            </g>
          </g>

          {/* Lush Campus Greenery & Framing Tree Canopies (Right & Background) */}
          <g opacity="0.95">
            {/* Midground Trees */}
            <ellipse cx="380" cy="340" rx="45" ry="55" fill="url(#treeGreen)" />
            <ellipse cx="410" cy="350" rx="35" ry="45" fill="url(#treeGreen)" />
            <ellipse cx="860" cy="340" rx="55" ry="65" fill="url(#treeGreen)" />
            <ellipse cx="910" cy="350" rx="45" ry="50" fill="url(#treeGreen)" />

            {/* Foreground Right Top Framing Foliage (as seen in the reference photo) */}
            <ellipse cx="1380" cy="60" rx="140" ry="110" fill="url(#treeGreen)" />
            <ellipse cx="1420" cy="140" rx="120" ry="90" fill="url(#treeGreen)" />
            <ellipse cx="1300" cy="40" rx="90" ry="70" fill="url(#treeGreen)" />
            <ellipse cx="1240" cy="10" rx="70" ry="50" fill="url(#treeGreen)" />
          </g>
        </svg>
      </div>

      {/* 3. Wet Polished Asphalt Plaza & Mirror Reflections */}
      <div className="campus-wet-plaza">
        <div className="plaza-reflection-blur" />
        <div className="plaza-surface-shimmer" />
      </div>

      {/* 4. Top-Left & Bottom Framing Brand Waves (Exact match with reference image) */}
      <div className="brand-corner-waves">
        {/* Top-Left Cyan & Electric Blue Brand Swoosh */}
        <svg
          className="brand-wave-top-left"
          viewBox="0 0 320 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 0 L180 0 Q110 50 70 120 Q30 180 0 220 Z"
            fill="url(#swooshGradient1)"
          />
          <path
            d="M0 0 L120 0 Q70 45 40 100 Q15 150 0 180 Z"
            fill="url(#swooshGradient2)"
            opacity="0.85"
          />
          <defs>
            <linearGradient id="swooshGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="60%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
            <linearGradient id="swooshGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00f0ff" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
        </svg>

        {/* Bottom Framing Waves */}
        <svg
          className="brand-wave-bottom"
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 140 L0 80 Q180 40 380 95 Q580 150 820 100 Q1060 50 1440 90 L1440 140 Z"
            fill="url(#bottomWaveGrad)"
          />
          <defs>
            <linearGradient id="bottomWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="35%" stopColor="#0369a1" />
              <stop offset="70%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* 5. Continuous Motorcycle Riding Animation Layer */}
      <MotorcycleAnimation showGroundCircle={true} />
    </div>
  );
};
