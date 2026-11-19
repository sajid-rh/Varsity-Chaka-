import React from "react";
import "./MotorcycleAnimation.css";

interface MotorcycleAnimationProps {
  showGroundCircle?: boolean;
}

export const MotorcycleAnimation: React.FC<MotorcycleAnimationProps> = ({
  showGroundCircle = true,
}) => {
  return (
    <div className="motorcycle-track" aria-hidden="true">
      {/* Holographic Glowing Cyan Circle (matches the reference ground aura) */}
      {showGroundCircle && (
        <div className="hologram-circle-container">
          <div className="hologram-ring-outer" />
          <div className="hologram-ring-inner" />
        </div>
      )}

      {/* Main Animated Motorcycle Rig */}
      <div className="motorcycle-rig">
        {/* Dynamic Headlight Beam projecting forward on the road */}
        <div className="headlight-beam" />

        {/* Chassis & Suspension Container */}
        <div className="motorcycle-chassis-wrap">
          <svg
            className="motorcycle-svg"
            viewBox="0 0 440 320"
            width="100%"
            height="100%"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Electric Blue Fairing Gradient */}
              <linearGradient id="fairingBlue" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="40%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#1e40af" />
              </linearGradient>

              {/* White Pearl Fairing Gradient */}
              <linearGradient id="fairingWhite" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="70%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>

              {/* Carbon / Dark Metallic Frame */}
              <linearGradient id="frameDark" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Chrome Exhaust Gradient */}
              <linearGradient id="exhaustChrome" x1="0%" y1="0%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="40%" stopColor="#f8fafc" />
                <stop offset="70%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>

              {/* Visor Sky Reflection */}
              <linearGradient id="visorReflection" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
                <stop offset="45%" stopColor="#0f172a" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.85" />
              </linearGradient>

              {/* Glow Filter for Headlights */}
              <filter id="headlightGlow" x="-20%" y="-20%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* 1. REAR WHEEL ASSEMBLY (Rotates Independently Around Axle cx=110, cy=220) */}
            <g className="moto-wheel-rear" style={{ transformOrigin: "110px 220px" }}>
              {/* Outer Tire */}
              <circle cx="110" cy="220" r="42" stroke="#0f172a" strokeWidth="13" />
              <circle cx="110" cy="220" r="47.5" stroke="#1e293b" strokeWidth="2.5" strokeDasharray="4 6" />
              {/* Rim Outer Lip (Blue) */}
              <circle cx="110" cy="220" r="35" stroke="#0284c7" strokeWidth="3" fill="#090d16" />
              {/* Brake Disc Rotor */}
              <circle cx="110" cy="220" r="23" stroke="#94a3b8" strokeWidth="3.5" strokeDasharray="3 3" fill="none" />
              {/* 5-Split Spokes */}
              <g stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round">
                <line x1="110" y1="220" x2="110" y2="187" />
                <line x1="110" y1="220" x2="141" y2="209" />
                <line x1="110" y1="220" x2="129" y2="248" />
                <line x1="110" y1="220" x2="91" y2="248" />
                <line x1="110" y1="220" x2="79" y2="209" />
              </g>
              {/* Center Axle Nut */}
              <circle cx="110" cy="220" r="6" fill="#f8fafc" stroke="#0284c7" strokeWidth="2" />
            </g>

            {/* 2. REAR SWINGARM, SUSPENSION & EXHAUST (Static relative to chassis) */}
            <g id="chassis-drive">
              {/* Swingarm */}
              <path d="M110 220 L185 195 L200 215 L115 228 Z" fill="url(#frameDark)" />
              {/* Rear Sprocket & Chain */}
              <circle cx="110" cy="220" r="16" stroke="#64748b" strokeWidth="2" fill="#1e293b" />
              <line x1="110" y1="205" x2="190" y2="210" stroke="#475569" strokeWidth="3" />
              <line x1="110" y1="235" x2="185" y2="225" stroke="#475569" strokeWidth="3" />
              {/* Rear Monoshock */}
              <rect x="175" y="180" width="10" height="24" rx="3" fill="#ef4444" transform="rotate(-25 175 180)" />
              {/* Rear Brake Caliper */}
              <rect x="94" y="200" width="14" height="10" rx="2" fill="#d97706" />
              {/* Upswept Sport Exhaust Muffler */}
              <path
                d="M175 220 L245 195 Q260 190 262 198 L256 208 Q252 214 240 218 L180 232 Z"
                fill="url(#exhaustChrome)"
                stroke="#334155"
                strokeWidth="1.2"
              />
              <ellipse cx="258" cy="202" rx="4" ry="7" fill="#0f172a" />
            </g>

            {/* 3. FRONT WHEEL ASSEMBLY (Rotates Independently Around Axle cx=335, cy=220) */}
            <g className="moto-wheel-front" style={{ transformOrigin: "335px 220px" }}>
              {/* Outer Tire */}
              <circle cx="335" cy="220" r="42" stroke="#0f172a" strokeWidth="13" />
              <circle cx="335" cy="220" r="47.5" stroke="#1e293b" strokeWidth="2.5" strokeDasharray="4 6" />
              {/* Rim Outer Lip (Blue) */}
              <circle cx="335" cy="220" r="35" stroke="#0284c7" strokeWidth="3" fill="#090d16" />
              {/* Dual Brake Discs */}
              <circle cx="335" cy="220" r="26" stroke="#94a3b8" strokeWidth="4" strokeDasharray="3 3" fill="none" />
              {/* 5-Split Spokes */}
              <g stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round">
                <line x1="335" y1="220" x2="335" y2="187" />
                <line x1="335" y1="220" x2="366" y2="209" />
                <line x1="335" y1="220" x2="354" y2="248" />
                <line x1="335" y1="220" x2="316" y2="248" />
                <line x1="335" y1="220" x2="304" y2="209" />
              </g>
              {/* Center Axle Nut */}
              <circle cx="335" cy="220" r="6" fill="#f8fafc" stroke="#0284c7" strokeWidth="2" />
            </g>

            {/* 4. FRONT FORKS & BRAKE CALIPERS */}
            <g id="front-suspension">
              {/* Gold Inverted Telescopic Forks */}
              <line x1="335" y1="220" x2="305" y2="135" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
              <line x1="339" y1="218" x2="309" y2="135" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
              {/* Front Fender / Mudguard (Blue) */}
              <path d="M305 185 Q335 170 365 190 Q345 178 320 180 Z" fill="#0284c7" stroke="#0369a1" />
              {/* Front Caliper */}
              <rect x="338" y="210" width="12" height="18" rx="2" fill="#d97706" stroke="#b45309" />
            </g>

            {/* 5. MAIN SPORT FAIRING & BODYWORK (Blue, White, Carbon) */}
            <g id="motorcycle-bodywork">
              {/* Engine Block & Dark Radiator Under-Tray */}
              <path d="M195 185 L260 185 L285 220 L210 230 Z" fill="url(#frameDark)" />
              <rect x="235" y="195" width="28" height="20" rx="3" fill="#334155" />
              <line x1="238" y1="200" x2="260" y2="200" stroke="#64748b" strokeWidth="1.5" />
              <line x1="238" y1="205" x2="260" y2="205" stroke="#64748b" strokeWidth="1.5" />
              <line x1="238" y1="210" x2="260" y2="210" stroke="#64748b" strokeWidth="1.5" />

              {/* Lower White Fairing Belly Pan with Vent Slits */}
              <path
                d="M185 215 L245 205 L295 218 L270 236 L205 234 Z"
                fill="url(#fairingWhite)"
                stroke="#cbd5e1"
                strokeWidth="1.2"
              />
              <polygon points="230,214 245,212 242,220 228,222" fill="#0f172a" />
              <polygon points="250,213 265,212 262,221 248,222" fill="#0f172a" />

              {/* Mid Fairing (White & Blue Contrast) */}
              <path
                d="M225 150 L290 145 L320 175 L280 205 L230 190 Z"
                fill="url(#fairingWhite)"
                stroke="#cbd5e1"
                strokeWidth="1.2"
              />

              {/* Fuel Tank (Sculpted Electric Blue with Highlights) */}
              <path
                d="M210 145 Q240 120 275 125 L295 150 L230 160 Z"
                fill="url(#fairingBlue)"
                stroke="#0369a1"
                strokeWidth="1.5"
              />
              <path d="M225 135 Q250 125 270 130" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" fill="none" />

              {/* Front Aerodynamic Nose Fairing */}
              <path
                d="M285 130 L345 140 Q360 148 340 168 L310 165 L295 145 Z"
                fill="url(#fairingBlue)"
                stroke="#0284c7"
                strokeWidth="1.5"
              />

              {/* Clear Aerodynamic Bubble Windscreen */}
              <path
                d="M295 130 Q325 105 340 138 Z"
                fill="rgba(56, 189, 248, 0.35)"
                stroke="#7dd3fc"
                strokeWidth="1.2"
              />

              {/* Aggressive LED Projector Headlights (Vibrant Cyan Glow) */}
              <polygon
                points="335,152 355,148 348,158 332,156"
                fill="#00f0ff"
                filter="url(#headlightGlow)"
              />
              <circle cx="342" cy="154" r="2.5" fill="#ffffff" />

              {/* Clip-on Handlebars & Mirrors */}
              <path d="M295 135 L308 128 L314 135" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" fill="none" />
              <rect x="312" y="125" width="10" height="4" rx="1.5" fill="#0284c7" />

              {/* Rider Seat & Rear Upswept Tail Cowl */}
              <path d="M175 160 Q195 165 215 155 L210 168 Q185 172 170 165 Z" fill="#0f172a" />
              <path
                d="M135 155 Q165 152 185 165 L175 175 Q150 168 128 178 Z"
                fill="url(#fairingBlue)"
                stroke="#0369a1"
                strokeWidth="1.2"
              />
              {/* Integrated LED Tail Light */}
              <polygon points="126,176 132,174 130,180" fill="#ef4444" />
              {/* License Plate Bracket */}
              <line x1="128" y1="178" x2="118" y2="195" stroke="#334155" strokeWidth="2.5" />
              <rect x="110" y="195" width="16" height="10" rx="1" fill="#f8fafc" stroke="#0f172a" strokeWidth="1" />
            </g>

            {/* 6. THE RIDER (Articulated Group with Natural Dynamics) */}
            <g className="moto-rider-group">
              {/* Lower Body: Legs & Boots */}
              <g id="rider-legs">
                {/* Thigh (Leaned forward on tank) */}
                <path d="M190 155 Q215 150 240 180 L220 188 Q200 165 180 165 Z" fill="#1e293b" />
                {/* Shin & Knee Slider */}
                <path d="M240 180 L225 220 L212 218 L225 185 Z" fill="#0f172a" />
                <circle cx="238" cy="182" r="5" fill="#f8fafc" stroke="#0284c7" strokeWidth="1.5" />
                {/* Racing Boot on Rear-Set Peg */}
                <path d="M225 220 L242 222 L240 227 L220 226 Z" fill="#0284c7" stroke="#0f172a" strokeWidth="1.2" />
                <circle cx="218" cy="224" r="2.5" fill="#94a3b8" />
              </g>

              {/* Torso & Sport Backpack */}
              <g id="rider-torso">
                {/* Backpack (Black with Blue Accents) */}
                <path
                  d="M170 120 Q160 145 180 155 L195 135 Z"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1.5"
                />
                <path d="M166 128 Q162 142 175 148" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" fill="none" />

                {/* Technical Leather Riding Jacket (Black/White/Blue) */}
                <path
                  d="M180 125 L225 130 L250 158 L200 165 Z"
                  fill="#1e293b"
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
                <path d="M195 127 L230 132 L225 148 L190 142 Z" fill="#ffffff" />
                <path d="M205 130 L225 133 L220 142 L202 138 Z" fill="#0284c7" />

                {/* Shoulder Armor Slider */}
                <ellipse cx="225" cy="128" rx="8" ry="6" fill="#0284c7" stroke="#ffffff" strokeWidth="1" />
              </g>

              {/* Arms & Hands (Gripping Clip-On Handlebar) */}
              <g id="rider-arms">
                {/* Upper Arm & Forearm */}
                <path
                  d="M225 128 L270 142 L305 132 L298 126 L265 135 Z"
                  fill="#1e293b"
                  stroke="#0f172a"
                  strokeWidth="1"
                />
                <line x1="240" y1="135" x2="280" y2="138" stroke="#ffffff" strokeWidth="2" />
                {/* Padded Glove */}
                <ellipse cx="305" cy="132" rx="5" ry="4" fill="#0284c7" stroke="#0f172a" strokeWidth="1" />
              </g>

              {/* Full-Face Aerodynamic Helmet with Sky Reflection Visor */}
              <g id="rider-helmet">
                {/* Neck & Balaclava */}
                <rect x="225" y="115" width="12" height="12" rx="3" fill="#0f172a" />
                {/* Helmet Shell (Aerodynamic shape in Metallic Blue & White) */}
                <path
                  d="M218 108 Q218 82 245 80 Q272 82 268 112 Q255 125 230 120 Z"
                  fill="url(#fairingBlue)"
                  stroke="#0284c7"
                  strokeWidth="1.5"
                />
                {/* White Speed Graphic Stripe on Helmet */}
                <path
                  d="M224 88 Q242 84 256 94 Q245 92 230 95 Z"
                  fill="#ffffff"
                />
                {/* Tinted Visor (Reflecting the Blue Sky & Campus Horizon) */}
                <path
                  d="M242 92 Q265 92 266 108 Q248 112 236 106 Z"
                  fill="url(#visorReflection)"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                />
                {/* Visor Glare Glint */}
                <path d="M245 95 Q258 95 260 102" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.85" />
              </g>
            </g>
          </svg>
        </div>

        {/* Realistic Wet Ground Shimmering Mirror Reflection */}
        <div className="moto-ground-reflection">
          <svg viewBox="0 0 440 320" width="100%" height="100%" fill="none">
            {/* Soft reflected silhouette of wheels and fairing */}
            <circle cx="110" cy="220" r="42" fill="#0284c7" opacity="0.3" />
            <circle cx="335" cy="220" r="42" fill="#0284c7" opacity="0.3" />
            <path d="M110 220 L335 220 L345 140 L210 145 Z" fill="#0284c7" opacity="0.25" />
            <path d="M218 108 Q268 112 230 120 Z" fill="#38bdf8" opacity="0.2" />
          </svg>
        </div>
      </div>
    </div>
  );
};
