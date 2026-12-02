"use client";

import React, { useId, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export type ServicePreviewVariant =
  | "identities"
  | "systems"
  | "guidelines"
  | "toolkits";

export interface ServiceStackItem {
  id: string;
  indexLabel?: string;
  category: string;
  headline: string;
  description: string;
  previewVariant?: ServicePreviewVariant;
  customPreview?: React.ReactNode;
}

export interface StickyServicesStackProps
  extends React.HTMLAttributes<HTMLElement> {
  sectionLabel?: string;
  sectionIntro?: string;
  ctaLabel?: string;
  ctaHref?: string;
  items: ServiceStackItem[];
  enableStackDimming?: boolean;
  animatePreviews?: boolean;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function ServicePreviewMedia({
  variant,
  animate,
  prefersReducedMotion,
}: {
  variant: ServicePreviewVariant;
  animate: boolean;
  prefersReducedMotion: boolean;
}) {
  const hoverMotion = prefersReducedMotion ? undefined : { y: -2, scale: 1.015 };

  if (variant === "identities") {
    return (
      <motion.div
        whileHover={hoverMotion}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="relative flex aspect-[16/9] w-[205px] items-center justify-center overflow-hidden rounded-[8px] border border-black/15 bg-[#eeece5] text-[#171715] sm:w-[224px]"
        aria-hidden="true"
      >
        <motion.div
          className="pointer-events-none absolute inset-0 bg-[#55594a]"
          animate={animate ? { opacity: [0, 0, 1, 1, 0] } : { opacity: 0 }}
          transition={
            animate
              ? {
                  duration: 6,
                  times: [0, 0.62, 0.68, 0.9, 0.96],
                  repeat: Infinity,
                  ease: EDITORIAL_EASE,
                }
              : undefined
          }
        />

        <motion.div
          className="absolute inset-0 flex items-center justify-start px-5"
          animate={
            animate
              ? { opacity: [1, 1, 0, 0, 1], x: [0, 12, 24, -12, 0] }
              : { opacity: 0 }
          }
          transition={
            animate
              ? {
                  duration: 6,
                  times: [0, 0.25, 0.34, 0.92, 1],
                  repeat: Infinity,
                  ease: EDITORIAL_EASE,
                }
              : undefined
          }
        >
          <svg viewBox="0 0 28 28" className="h-9 w-9" fill="none">
            <rect width="28" height="28" rx="7" fill="#171715" />
            <path
              d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
              stroke="#f6f4ee"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        <motion.div
          className="relative z-10 flex items-center gap-2.5 px-4"
          animate={
            animate
              ? { opacity: [0, 0, 1, 1, 0, 0], y: [8, 8, 0, 0, -6, 8] }
              : { opacity: 1, y: 0 }
          }
          transition={
            animate
              ? {
                  duration: 6,
                  times: [0, 0.26, 0.36, 0.6, 0.68, 1],
                  repeat: Infinity,
                  ease: EDITORIAL_EASE,
                }
              : undefined
          }
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] bg-[#171715] text-[12px] font-bold text-[#f6f4ee]">
            E
          </div>
          <div className="flex flex-col leading-[0.98] font-semibold tracking-[-0.03em] text-[#171715]">
            <span className="text-[15px]">Rubric</span>
            <span className="text-[15px]">Grounded</span>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  if (variant === "systems") {
    const tiles = [
      { bg: "bg-[#55594a] text-[#f6f4ee]", label: "01" },
      { bg: "bg-[#171715]", shape: "arc" as const },
      { bg: "bg-[#fbfaf8] text-[#171715]", label: "SQL" },
      { bg: "bg-[#fbfaf8] text-[#8a5b3e]", label: "85" },
      { bg: "bg-[#c18b6b] text-[#f6f4ee]", label: "" },
      { bg: "bg-[#1e1d1a]", shape: "cross" as const },
      { bg: "bg-[#627e4a]", shape: "orb" as const },
      { bg: "bg-[#171715] text-[#f6f4ee]", label: "✓" },
    ];

    return (
      <motion.div
        whileHover={hoverMotion}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="relative grid aspect-[16/9] w-[205px] grid-cols-4 grid-rows-2 gap-1 overflow-hidden rounded-[8px] border border-black/15 bg-[#171715] p-1.5 sm:w-[224px]"
        aria-hidden="true"
      >
        {tiles.map((tile, idx) => (
          <motion.div
            key={idx}
            className={cn(
              "relative flex items-center justify-center overflow-hidden rounded-[4px] text-[11px] font-bold tracking-tight",
              tile.bg,
            )}
            animate={
              animate
                ? { opacity: [0.84, 1, 0.84], scale: [1, 1.03, 1] }
                : undefined
            }
            transition={
              animate
                ? {
                    duration: 3.4,
                    delay: idx * 0.16,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : undefined
            }
          >
            {tile.shape === "arc" && (
              <svg viewBox="0 0 24 24" className="h-5 w-5">
                <path d="M4 20A16 16 0 0 1 20 4v16H4Z" fill="#777b62" />
                <circle cx="15" cy="15" r="4" fill="#c18b6b" />
              </svg>
            )}
            {tile.shape === "cross" && (
              <svg viewBox="0 0 24 24" className="h-4 w-4">
                <path
                  d="M5 5l14 14M19 5L5 19"
                  stroke="#c18b6b"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            )}
            {tile.shape === "orb" && (
              <div className="h-5 w-5 rounded-full bg-gradient-to-tr from-[#eeece5] via-[#8fa17f] to-[#c18b6b]" />
            )}
            {tile.label && <span>{tile.label}</span>}
          </motion.div>
        ))}
      </motion.div>
    );
  }

  if (variant === "guidelines") {
    const pills = [
      "bg-[#171715]",
      "bg-[#55594a]",
      "bg-[#777b62]",
      "bg-[#8fa17f]",
      "bg-[#c18b6b]",
      "bg-[#d6c2ad]",
    ];

    return (
      <motion.div
        whileHover={hoverMotion}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
        className="relative aspect-[16/9] w-[205px] overflow-hidden rounded-[8px] bg-gradient-to-br from-[#55594a] via-[#777b62] to-[#c18b6b] p-[4px] sm:w-[224px]"
        aria-hidden="true"
      >
        <div className="flex h-full w-full flex-col justify-between rounded-[5px] bg-[#fbfaf8] p-2.5 text-[#171715]">
          <div className="flex flex-col gap-0.5">
            <span className="text-[10px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#55594a]">
              Partial
              <br />
              Credit 3-pt
            </span>
            <span className="mt-1 h-[2px] w-10 rounded-full bg-[#dedbd2]" />
            <span className="h-[2px] w-7 rounded-full bg-[#dedbd2]" />
          </div>
          <div className="flex flex-col items-end gap-[2.5px]">
            {pills.map((pillColor, idx) => (
              <motion.span
                key={pillColor}
                className={cn("h-[5.5px] w-5 rounded-full", pillColor)}
                style={{ marginRight: `${(pills.length - 1 - idx) * 8}px` }}
                animate={animate ? { x: [0, 4, 0] } : undefined}
                transition={
                  animate
                    ? {
                        duration: 2.8,
                        delay: idx * 0.12,
                        repeat: Infinity,
                        ease: EDITORIAL_EASE,
                      }
                    : undefined
                }
              />
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={hoverMotion}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className="relative flex aspect-[16/9] w-[205px] flex-col justify-between overflow-hidden rounded-[8px] border border-black/15 bg-[#171715] p-3 text-[#f6f4ee] sm:w-[224px]"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between text-[9px] font-medium tracking-tight text-[#a19a91]">
        <span>reasoning.log</span>
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[8px] text-[#eeece5]">
          audit
        </span>
      </div>

      <svg viewBox="0 0 160 52" className="h-12 w-full overflow-visible">
        <path
          d="M4 46 C 36 46, 48 6, 156 6"
          fill="none"
          stroke="rgba(246,244,238,0.18)"
          strokeWidth="1.5"
        />
        <motion.path
          d="M4 46 C 36 46, 48 6, 156 6"
          fill="none"
          stroke="#8fa17f"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0.25 }}
          animate={animate ? { pathLength: [0.15, 1, 0.15] } : { pathLength: 1 }}
          transition={
            animate
              ? { duration: 3.8, repeat: Infinity, ease: EDITORIAL_EASE }
              : undefined
          }
        />
        <motion.circle
          r="3.5"
          fill="#f6f4ee"
          cx="4"
          cy="46"
          animate={
            animate
              ? { cx: [4, 54, 156, 4], cy: [46, 14, 6, 46] }
              : { cx: 156, cy: 6 }
          }
          transition={
            animate
              ? { duration: 3.8, repeat: Infinity, ease: EDITORIAL_EASE }
              : undefined
          }
        />
      </svg>
    </motion.div>
  );
}

interface StickyServiceCardProps {
  item: ServiceStackItem;
  index: number;
  total: number;
  enableStackDimming: boolean;
  animatePreviews: boolean;
  prefersReducedMotion: boolean;
}

function StickyServiceCard({
  item,
  index,
  total,
  enableStackDimming,
  animatePreviews,
  prefersReducedMotion,
}: StickyServiceCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const isLast = index === total - 1;

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    mass: 0.5,
  });

  const targetScale = enableStackDimming
    ? Math.max(0.92, 1 - (total - 1 - index) * 0.025)
    : 1;

  const cardScale = useTransform(
    smoothProgress,
    [0, 1],
    prefersReducedMotion || isLast ? [1, 1] : [1, targetScale],
  );

  const cardY = useTransform(
    smoothProgress,
    [0, 1],
    prefersReducedMotion || isLast ? [0, 0] : [0, -14],
  );

  const overlayOpacity = useTransform(
    smoothProgress,
    [0, 1],
    prefersReducedMotion || !enableStackDimming || isLast ? [0, 0] : [0, 0.14],
  );

  const isAltSurface = index % 2 === 1;

  return (
    <div
      ref={cardRef}
      className={cn(isLast ? "relative" : "sticky top-0")}
      style={{ zIndex: index + 1 }}
    >
      <motion.article
        aria-labelledby={headingId}
        style={{
          scale: cardScale,
          y: cardY,
          transformOrigin: "top center",
          backgroundColor: isAltSurface ? "#eeece5" : "#f6f4ee",
          borderColor: "#dedbd2",
          color: "#171715",
        }}
        className={cn(
          "relative w-full border-t will-change-transform",
          index > 0 && "shadow-[0_-10px_28px_rgba(23,23,21,0.04)]",
        )}
      >
        <motion.div
          aria-hidden="true"
          style={{ opacity: overlayOpacity }}
          className="pointer-events-none absolute inset-0 z-20 bg-[#171715]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-[1160px] grid-cols-1 gap-y-6 px-6 pt-10 pb-14 sm:px-8 sm:pt-12 sm:pb-20 md:grid-cols-12 md:gap-x-6">
          <div className="overflow-hidden md:col-span-3">
            <motion.span
              initial={prefersReducedMotion ? false : { y: "35%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
              style={{ fontFamily: "var(--font-playfair-display), Georgia, serif" }}
              className="block text-[4rem] leading-[0.86] font-normal tracking-[-0.05em] tabular-nums select-none sm:text-[5.5rem] lg:text-[7rem]"
              aria-hidden="true"
            >
              {item.indexLabel ?? String(index + 1).padStart(2, "0")}
            </motion.span>
          </div>

          <div className="overflow-hidden md:col-span-2 md:pt-2">
            <motion.span
              initial={prefersReducedMotion ? false : { y: "100%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.55,
                delay: 0.05,
                ease: EDITORIAL_EASE,
              }}
              className="inline-block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#77766f]"
            >
              {item.category}
            </motion.span>
          </div>

          <div className="flex flex-col md:col-span-7">
            <div className="overflow-hidden">
              <motion.h3
                id={headingId}
                initial={
                  prefersReducedMotion ? false : { y: "28%", opacity: 0 }
                }
                whileInView={{ y: "0%", opacity: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.68,
                  delay: 0.08,
                  ease: EDITORIAL_EASE,
                }}
                style={{ fontFamily: "var(--font-playfair-display), Georgia, serif" }}
                className="max-w-[560px] text-[1.85rem] leading-[1.06] font-normal tracking-[-0.035em] sm:text-[2.35rem] lg:text-[2.85rem]"
              >
                {item.headline}
              </motion.h3>
            </div>

            {(item.customPreview || item.previewVariant) && (
              <motion.div
                initial={
                  prefersReducedMotion ? false : { y: 14, opacity: 0 }
                }
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.6,
                  delay: 0.14,
                  ease: EDITORIAL_EASE,
                }}
                className="mt-7 mb-7"
              >
                {item.customPreview ? (
                  item.customPreview
                ) : (
                  <ServicePreviewMedia
                    variant={item.previewVariant!}
                    animate={animatePreviews && !prefersReducedMotion}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                )}
              </motion.div>
            )}

            <motion.p
              initial={
                prefersReducedMotion ? false : { y: 12, opacity: 0 }
              }
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.6,
                delay: 0.18,
                ease: EDITORIAL_EASE,
              }}
              className="max-w-[460px] text-[14px] leading-[1.75] text-[#68645f]"
            >
              {item.description}
            </motion.p>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function StickyServicesStack({
  sectionLabel,
  sectionIntro,
  ctaLabel,
  ctaHref,
  items,
  enableStackDimming = true,
  animatePreviews = true,
  className,
  ...rest
}: StickyServicesStackProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      className={cn("relative w-full bg-[#f6f4ee] text-[#171715]", className)}
      {...rest}
    >
      {(sectionLabel || sectionIntro || ctaLabel) && (
        <div className="mx-auto grid w-full max-w-[1160px] grid-cols-1 gap-4 px-6 pt-16 pb-10 sm:px-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            {sectionLabel && (
              <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#77766f]">
                {sectionLabel}
              </span>
            )}
          </div>
          <div className="flex flex-col items-start gap-4 md:col-span-7 md:flex-row md:items-end md:justify-between">
            {sectionIntro && (
              <p className="max-w-[420px] text-[14.5px] leading-[1.7] text-[#68645f]">
                {sectionIntro}
              </p>
            )}
            {ctaLabel && ctaHref && (
              <a
                href={ctaHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#171715] px-5 py-2.5 text-[12.5px] font-medium text-[#f6f4ee] transition hover:bg-[#2f2e2a] shrink-0"
              >
                {ctaLabel} →
              </a>
            )}
          </div>
        </div>
      )}

      <div className="relative w-full border-b border-[#dedbd2]">
        {items.map((item, idx) => (
          <StickyServiceCard
            key={item.id}
            item={item}
            index={idx}
            total={items.length}
            enableStackDimming={enableStackDimming}
            animatePreviews={animatePreviews}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
