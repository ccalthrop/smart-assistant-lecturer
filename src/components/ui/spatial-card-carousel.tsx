"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

function cn(...classes: Array<string | undefined | null | false>): string {
  return classes.filter(Boolean).join(" ");
}

export interface SpatialCardItem {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  imageAlt?: string;
  renderContent?: () => React.ReactNode;
}

export interface SpatialCardCarouselProps
  extends React.HTMLAttributes<HTMLDivElement> {
  items: SpatialCardItem[];
  autoPlay?: boolean;
  interval?: number;
  pauseOnHover?: boolean;
  activeIndex?: number;
  onActiveChange?: (index: number, item: SpatialCardItem) => void;
  ariaLabel?: string;
}

interface OrbitalSlot {
  xPct: number;
  yPct: number;
  zPx: number;
  scale: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  opacity: number;
  zIndex: number;
  blur: number;
}

const ORBITAL_SPRING = {
  type: "spring" as const,
  stiffness: 170,
  damping: 26,
  mass: 0.9,
};

const ORBITAL_SLOTS: OrbitalSlot[] = [
  // Slot 0: Hero focal center (z: 0 for razor-sharp 1:1 rendering)
  {
    xPct: 0,
    yPct: 0,
    zPx: 0,
    scale: 1,
    rotateX: 0,
    rotateY: 0,
    rotateZ: 0,
    opacity: 1,
    zIndex: 40,
    blur: 0,
  },
  // Slot 1: Upper-left mid-ground
  {
    xPct: -78,
    yPct: -44,
    zPx: -80,
    scale: 0.42,
    rotateX: 7,
    rotateY: 15,
    rotateZ: -4,
    opacity: 0.94,
    zIndex: 24,
    blur: 0,
  },
  // Slot 2: Lower-left satellite
  {
    xPct: -68,
    yPct: 48,
    zPx: -60,
    scale: 0.44,
    rotateX: -6,
    rotateY: 13,
    rotateZ: 4,
    opacity: 0.96,
    zIndex: 28,
    blur: 0,
  },
  // Slot 3: Mid-right satellite
  {
    xPct: 92,
    yPct: 8,
    zPx: -95,
    scale: 0.42,
    rotateX: 4,
    rotateY: -16,
    rotateZ: 3,
    opacity: 0.92,
    zIndex: 22,
    blur: 0,
  },
  // Slot 4: Upper-right satellite
  {
    xPct: 82,
    yPct: -46,
    zPx: -140,
    scale: 0.36,
    rotateX: 9,
    rotateY: -14,
    rotateZ: 5,
    opacity: 0.88,
    zIndex: 18,
    blur: 0.25,
  },
  // Slot 5: Far-left middle
  {
    xPct: -108,
    yPct: 6,
    zPx: -180,
    scale: 0.34,
    rotateX: -5,
    rotateY: 20,
    rotateZ: -5,
    opacity: 0.82,
    zIndex: 14,
    blur: 0.4,
  },
  // Slot 6: Lower-right satellite
  {
    xPct: 72,
    yPct: 50,
    zPx: -115,
    scale: 0.38,
    rotateX: -7,
    rotateY: -13,
    rotateZ: -3,
    opacity: 0.9,
    zIndex: 20,
    blur: 0.2,
  },
  // Slot 7: Deep upper-center
  {
    xPct: -4,
    yPct: -60,
    zPx: -240,
    scale: 0.28,
    rotateX: 11,
    rotateY: 4,
    rotateZ: -2,
    opacity: 0.72,
    zIndex: 10,
    blur: 0.7,
  },
  // Slot 8: Deep lower-center
  {
    xPct: 6,
    yPct: 60,
    zPx: -220,
    scale: 0.28,
    rotateX: -9,
    rotateY: -4,
    rotateZ: 3,
    opacity: 0.75,
    zIndex: 12,
    blur: 0.55,
  },
  // Slot 9: Deep right-back (balanced against Slot 5 -108)
  {
    xPct: 106,
    yPct: -12,
    zPx: -270,
    scale: 0.28,
    rotateX: 6,
    rotateY: -20,
    rotateZ: 6,
    opacity: 0.7,
    zIndex: 8,
    blur: 0.75,
  },
];

function getOrbitalSlot(offset: number, total: number): OrbitalSlot {
  if (offset === 0) return ORBITAL_SLOTS[0];
  if (offset < ORBITAL_SLOTS.length) return ORBITAL_SLOTS[offset];

  const angle = (offset / Math.max(total, 1)) * Math.PI * 2 - Math.PI / 2;
  return {
    xPct: Math.cos(angle) * 96,
    yPct: Math.sin(angle) * 50,
    zPx: -220,
    scale: 0.3,
    rotateX: 6,
    rotateY: Math.cos(angle) * -18,
    rotateZ: Math.sin(angle) * 5,
    opacity: 0.72,
    zIndex: 8,
    blur: 0.7,
  };
}

export const SpatialCardCarousel = React.forwardRef<
  HTMLDivElement,
  SpatialCardCarouselProps
>(
  (
    {
      items,
      autoPlay = true,
      interval = 4200,
      pauseOnHover = true,
      activeIndex: controlledIndex,
      onActiveChange,
      ariaLabel = "3D spatial card showcase",
      className,
      ...rest
    },
    ref
  ) => {
    const shouldReduceMotion = useReducedMotion();
    const total = items.length;
    const [internalIndex, setInternalIndex] = useState(0);
    const activeIndex =
      controlledIndex !== undefined
        ? ((controlledIndex % total) + total) % total
        : internalIndex;

    const [isHovered, setIsHovered] = useState(false);
    const [interactionTick, setInteractionTick] = useState(0);
    const [spreadScale, setSpreadScale] = useState(1);

    const stageRef = useRef<HTMLDivElement | null>(null);
    const dragStartRef = useRef<{ x: number; y: number } | null>(null);
    const didDragRef = useRef(false);

    useEffect(() => {
      const el = stageRef.current;
      if (!el) return;

      const updateSpread = () => {
        const w = el.clientWidth;
        if (!w) return;
        // Scale orbital spread down smoothly on narrow tablet/mobile viewports so satellites stay unclipped
        const next = w >= 860 ? 1 : Math.max(0.42, Math.min(1, w / 860));
        setSpreadScale(next);
      };

      updateSpread();
      const ro = new ResizeObserver(updateSpread);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    const rawPointerX = useMotionValue(0);
    const rawPointerY = useMotionValue(0);
    const smoothTiltY = useSpring(rawPointerX, { stiffness: 120, damping: 24 });
    const smoothTiltX = useSpring(rawPointerY, { stiffness: 120, damping: 24 });
    const stageRotateY = useTransform(smoothTiltY, [-0.5, 0.5], [-5, 5]);
    const stageRotateX = useTransform(smoothTiltX, [-0.5, 0.5], [4, -4]);

    const updateIndex = useCallback(
      (next: number) => {
        const normalized = ((next % total) + total) % total;
        if (controlledIndex === undefined) {
          setInternalIndex(normalized);
        }
        onActiveChange?.(normalized, items[normalized]);
        setInteractionTick((t) => t + 1);
      },
      [controlledIndex, items, onActiveChange, total]
    );

    const stepBy = useCallback(
      (delta: number) => {
        updateIndex(activeIndex + delta);
      },
      [activeIndex, updateIndex]
    );

    useEffect(() => {
      if (!autoPlay || total <= 1) return;
      if (pauseOnHover && isHovered) return;

      const clampedInterval = Math.max(1200, interval);
      const timer = window.setInterval(() => {
        const next = (activeIndex + 1) % total;
        if (controlledIndex === undefined) {
          setInternalIndex(next);
        }
        onActiveChange?.(next, items[next]);
      }, clampedInterval);

      return () => window.clearInterval(timer);
    }, [
      activeIndex,
      autoPlay,
      controlledIndex,
      interval,
      isHovered,
      interactionTick,
      items,
      onActiveChange,
      pauseOnHover,
      total,
    ]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      didDragRef.current = false;
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (dragStartRef.current) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        if (Math.hypot(dx, dy) > 8) {
          didDragRef.current = true;
        }
      }

      if (shouldReduceMotion || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      rawPointerX.set((e.clientX - rect.left) / rect.width - 0.5);
      rawPointerY.set((e.clientY - rect.top) / rect.height - 0.5);
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragStartRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      dragStartRef.current = null;

      if (Math.abs(dx) >= 40) {
        stepBy(dx < 0 ? 1 : -1);
      }
    };

    const handlePointerCancel = () => {
      dragStartRef.current = null;
      didDragRef.current = false;
    };

    const handlePointerLeave = () => {
      setIsHovered(false);
      dragStartRef.current = null;
      rawPointerX.set(0);
      rawPointerY.set(0);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        stepBy(-1);
      }
    };

    const activeItem = items[activeIndex];

    return (
      <div
        ref={(node) => {
          stageRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerEnter={() => setIsHovered(true)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerLeave}
        className={cn("evaliene-spatial-stage", className)}
        style={{ perspective: "1500px" }}
        {...rest}
      >
        <div className="sr-only" aria-live="polite">
          {`Showing ${activeItem.title} (${activeIndex + 1} of ${total})`}
        </div>

        <motion.div
          className="evaliene-spatial-orbit"
          style={{
            transformStyle: "preserve-3d",
            rotateX: shouldReduceMotion ? 0 : stageRotateX,
            rotateY: shouldReduceMotion ? 0 : stageRotateY,
          }}
        >
          {items.map((item, idx) => {
            const offset = (idx - activeIndex + total) % total;
            const isHero = offset === 0;
            const slot = getOrbitalSlot(offset, total);
            const xPct = isHero ? 0 : slot.xPct * spreadScale;
            const yPct = isHero
              ? 0
              : slot.yPct * (spreadScale < 1 ? 0.82 : 1);

            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => {
                  if (didDragRef.current) return;
                  if (isHero) {
                    stepBy(1);
                  } else {
                    updateIndex(idx);
                  }
                }}
                aria-label={
                  isHero
                    ? `${item.title} (active, click to advance)`
                    : `Focus ${item.title}`
                }
                aria-current={isHero ? "true" : undefined}
                initial={false}
                animate={
                  shouldReduceMotion
                    ? {
                        x: `${xPct}%`,
                        y: `${yPct}%`,
                        scale: slot.scale,
                        opacity: isHero ? 1 : slot.opacity * 0.85,
                      }
                    : {
                        x: `${xPct}%`,
                        y: `${yPct}%`,
                        z: slot.zPx,
                        scale: slot.scale,
                        rotateX: slot.rotateX,
                        rotateY: slot.rotateY,
                        rotateZ: slot.rotateZ,
                        opacity: slot.opacity,
                      }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0.25 }
                    : {
                        x: ORBITAL_SPRING,
                        y: ORBITAL_SPRING,
                        z: ORBITAL_SPRING,
                        scale: ORBITAL_SPRING,
                        rotateX: ORBITAL_SPRING,
                        rotateY: ORBITAL_SPRING,
                        rotateZ: ORBITAL_SPRING,
                        opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                      }
                }
                whileHover={
                  !isHero && !shouldReduceMotion
                    ? {
                        scale: slot.scale * 1.08,
                        opacity: 1,
                        transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
                      }
                    : undefined
                }
                style={{
                  zIndex: slot.zIndex,
                  filter:
                    !shouldReduceMotion && slot.blur > 0
                      ? `blur(${slot.blur}px)`
                      : undefined,
                  transformStyle: "preserve-3d",
                  willChange: "transform, opacity",
                }}
                className={cn(
                  "evaliene-spatial-card",
                  isHero && "is-hero"
                )}
              >
                <motion.div
                  className="evaliene-spatial-card-inner"
                  animate={
                    shouldReduceMotion || isHero
                      ? { y: 0 }
                      : { y: [0, idx % 2 === 0 ? -5 : 5, 0] }
                  }
                  transition={
                    shouldReduceMotion || isHero
                      ? { duration: 0.4, ease: "easeOut" }
                      : {
                          duration: 5 + (idx % 3) * 0.9,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                  }
                >
                  {item.renderContent ? item.renderContent() : null}
                </motion.div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    );
  }
);

SpatialCardCarousel.displayName = "SpatialCardCarousel";
