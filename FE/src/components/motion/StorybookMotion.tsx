"use client";

import type { ReactNode } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const TACTILE_SPRING = {
  type: "spring" as const,
  stiffness: 220,
  damping: 22,
};

/**
 * 2.5px Dusty Rose -> Champagne Gold reading progress thread pinned to top viewport edge
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] origin-left bg-gradient-to-r from-[#BE4B66] via-[#D78B9D] to-[#C89F65]"
    />
  );
}

/**
 * Smooth Scroll Reveal Section wrapper
 */
interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function RevealSection({
  children,
  className,
  delay = 0,
}: RevealSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.75,
        delay,
        ease: EDITORIAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered Reveal Container for grids (4 Milestones, 4 Rooms, Exams, Sticky Notes)
 */
interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}

export function StaggerGroup({
  children,
  className,
  staggerDelay = 0.1,
}: StaggerGroupProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.04,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Child item inside StaggerGroup
 */
interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({ children, className }: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 26 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.75,
            ease: EDITORIAL_EASE,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Tactile Spring Card that gently lifts (y: -6), straightens rotation to 0deg, and blooms soft rose glow
 */
interface TactileCardProps {
  children: ReactNode;
  className?: string;
  restRotate?: number;
}

export function TactileCard({
  children,
  className,
  restRotate = 0,
}: TactileCardProps) {
  return (
    <motion.div
      initial={{ rotate: restRotate }}
      animate={{ rotate: restRotate }}
      whileHover={{
        y: -6,
        rotate: 0,
        boxShadow: "0 20px 44px -12px rgba(190, 75, 102, 0.19)",
      }}
      transition={TACTILE_SPRING}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Ultra-slow Ambient Pastel Clouds & Stardust Glints behind the Hero
 */
export function AmbientHeroAura() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <motion.div
        animate={{ x: [0, 18, -10, 0], y: [0, -14, 10, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-24 -left-20 h-[360px] w-[360px] rounded-full bg-[#FCEEF2]/85 blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -16, 12, 0], y: [0, 16, -12, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-10 right-0 h-[390px] w-[390px] rounded-full bg-[#F4ECF8]/75 blur-3xl"
      />
      <motion.div
        animate={{ x: [0, 12, -12, 0], y: [0, -10, 8, 0] }}
        transition={{ duration: 9.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-0 left-1/3 h-[280px] w-[340px] rounded-full bg-[#FAF3E3]/80 blur-3xl"
      />

      {/* Delicate Drifting Champagne Stardust Motes */}
      <motion.span
        animate={{ opacity: [0.25, 0.75, 0.25], y: [0, -10, 0] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 left-[12%] h-2 w-2 rounded-full bg-[#C89F65]/60"
      />
      <motion.span
        animate={{ opacity: [0.2, 0.65, 0.2], y: [0, -14, 0] }}
        transition={{
          duration: 10,
          delay: 1.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-36 right-[44%] h-1.5 w-1.5 rounded-full bg-[#BE4B66]/45"
      />
      <motion.span
        animate={{ opacity: [0.3, 0.8, 0.3], y: [0, -12, 0] }}
        transition={{
          duration: 9,
          delay: 0.8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-24 left-[36%] h-2 w-2 rounded-full bg-[#C89F65]/50"
      />
    </div>
  );
}
