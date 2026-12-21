import type { ReactNode } from "react";
import "./hero-problem-bridge.css";

interface HeroProblemBridgeProps {
  children: ReactNode;
}

export function HeroProblemBridge({ children }: HeroProblemBridgeProps) {
  return (
    <div className="evaliene-bridge-wrap">
      <div className="evaliene-bridge-stone" aria-hidden="true">
        <svg
          viewBox="0 0 1440 960"
          preserveAspectRatio="none"
          className="evaliene-bridge-stone-svg"
        >
          <defs>
            <linearGradient id="evalieneUnifiedStone" x1="15%" y1="0%" x2="88%" y2="85%">
              <stop offset="0%" stopColor="#1b1a18" />
              <stop offset="45%" stopColor="#121210" />
              <stop offset="100%" stopColor="#090908" />
            </linearGradient>
          </defs>
          {/* Smooth C + S cubic bezier wave: zero kinks, seamlessly bridges Hero bottom-right across ~70% of Section 02 */}
          <path
            d="M 1440 15
               C 1290 48, 1140 96, 980 155
               S 620 285, 430 390
               S 210 595, 340 725
               S 720 805, 1020 745
               S 1320 620, 1440 595
               L 1440 15 Z"
            fill="url(#evalieneUnifiedStone)"
          />
        </svg>
      </div>
      {children}
    </div>
  );
}
