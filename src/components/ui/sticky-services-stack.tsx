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

export interface ServiceStackItem {
  id: string;
  indexLabel?: string;
  category: string;
  headline: string;
  description: string;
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
}

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface StickyServiceCardProps {
  item: ServiceStackItem;
  index: number;
  total: number;
  enableStackDimming: boolean;
  prefersReducedMotion: boolean;
}

function StickyServiceCard({
  item,
  index,
  total,
  enableStackDimming,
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

            {item.customPreview && (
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
                {item.customPreview}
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
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
