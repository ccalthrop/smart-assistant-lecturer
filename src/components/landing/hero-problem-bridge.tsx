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
          viewBox="0 0 800 600"
          preserveAspectRatio="none"
          className="evaliene-bridge-stone-svg"
        >
          <defs>
            <linearGradient id="evalieneUnifiedStone" x1="15%" y1="0%" x2="88%" y2="85%">
              <stop offset="0%" stopColor="#3a3834" />
              <stop offset="38%" stopColor="#161614" />
              <stop offset="100%" stopColor="#090908" />
            </linearGradient>
          </defs>
          <path
            d="M 160 220 L 288 121 L 409 77 L 524 18 L 627 51 L 800 0 L 800 315 C 660 322, 520 415, 360 478 C 210 538, 95 495, 45 422 C 8 368, 82 282, 160 220 Z"
            fill="url(#evalieneUnifiedStone)"
          />
        </svg>
      </div>
      {children}
    </div>
  );
}
