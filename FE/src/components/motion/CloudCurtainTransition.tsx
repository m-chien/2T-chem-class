"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// Module-level flag:
// - False on initial SSR + hard page load (100% deterministic -> zero hydration mismatch)
// - Flips to true after first opening finishes, so subsequent client-side page switches
//   play the snappy 0.95s sculpted cloud-parting route veil.
let hasPlayedOpeningInTab = false;

const CLOUD_EASE = [0.22, 1, 0.36, 1] as const;
const SILKY_OUT = [0.16, 1, 0.3, 1] as const;

const FLOATING_BUBBLES = [
  { id: "b1", cx: 48, delay: 0.05, size: 5.5, driftX: -8, color: "#E8A6B8" },
  { id: "b2", cx: 56, delay: 0.22, size: 4, driftX: 9, color: "#D6B178" },
  { id: "b3", cx: 52, delay: 0.38, size: 6.5, driftX: -4, color: "#BE4B66" },
  { id: "b4", cx: 45, delay: 0.52, size: 3.5, driftX: 11, color: "#C89F65" },
  { id: "b5", cx: 58, delay: 0.66, size: 4.5, driftX: -10, color: "#E5B4C2" },
];

const SPARKLE_STARS = [
  { id: "s1", top: "22%", left: "24%", size: 14, delay: 0.1 },
  { id: "s2", top: "28%", right: "23%", size: 12, delay: 0.3 },
  { id: "s3", bottom: "26%", left: "28%", size: 11, delay: 0.45 },
  { id: "s4", bottom: "22%", right: "26%", size: 15, delay: 0.2 },
  { id: "s5", top: "16%", left: "48%", size: 10, delay: 0.35 },
];

/**
 * Reusable plush cumulus cloud bank SVG used in 3 parallax depth layers.
 * side="left" builds thick billows along its right parting edge;
 * side="right" mirrors cleanly along its left parting edge.
 */
function CloudBankSVG({
  side,
  fillTop,
  fillBottom,
  rimColor,
  gradientId,
  className,
}: {
  side: "left" | "right";
  fillTop: string;
  fillBottom: string;
  rimColor: string;
  gradientId: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 600 900"
      preserveAspectRatio="none"
      className={className}
      style={side === "right" ? { transform: "scaleX(-1)" } : undefined}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={fillTop} />
          <stop offset="100%" stopColor={fillBottom} />
        </linearGradient>
      </defs>

      {/* Main lush cumulus body with deeply sculpted overlapping rounded puffs */}
      <path
        d="M0 0 H430 C495 20 538 78 515 142 C572 178 585 262 522 318 C584 366 592 465 524 522 C586 574 576 672 512 722 C558 776 534 862 455 900 H0 Z"
        fill={`url(#${gradientId})`}
      />
      {/* Sunlit champagne-rose rim highlight tracing the cloud puffs */}
      <path
        d="M430 0 C495 20 538 78 515 142 C572 178 585 262 522 318 C584 366 592 465 524 522 C586 574 576 672 512 722 C558 776 534 862 455 900"
        fill="none"
        stroke={rimColor}
        strokeWidth="3.5"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

export function CloudCurtainTransition() {
  const prefersReducedMotion = useReducedMotion();

  // Capture mode once at mount so SSR & client first paint match identically
  const [isFullOpening] = useState<boolean>(() => !hasPlayedOpeningInTab);
  const [phase, setPhase] = useState<"alchemy" | "parting" | "done">("alchemy");

  useEffect(() => {
    if (prefersReducedMotion) {
      hasPlayedOpeningInTab = true;
      setPhase("done");
      return;
    }

    hasPlayedOpeningInTab = true;

    // Timing:
    // Full Opening: 1.05s bubbling flask & golden orbital shimmer -> 1.15s 3-layer parallax cloud parting
    // Page Switch:  0.22s soft flask poise -> 0.78s silky cloud veil parting
    const partAtMs = isFullOpening ? 1050 : 280;
    const doneAtMs = isFullOpening ? 2250 : 1140;

    const partTimer = window.setTimeout(() => setPhase("parting"), partAtMs);
    const doneTimer = window.setTimeout(() => setPhase("done"), doneAtMs);

    return () => {
      window.clearTimeout(partTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isFullOpening, prefersReducedMotion]);

  if (prefersReducedMotion || phase === "done") return null;

  const isParting = phase === "parting";
  const baseDuration = isFullOpening ? 1.08 : 0.72;

  return (
    <AnimatePresence>
      <div
        className={`fixed inset-0 z-[80] overflow-hidden select-none ${
          isParting ? "pointer-events-none" : "pointer-events-auto"
        }`}
      >
        <div aria-hidden="true" className="absolute inset-0">
        {/* BACKDROP DAWN SKY VEIL (Fades smoothly as clouds open) */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: isParting ? 0 : 1 }}
          transition={{ duration: baseDuration * 0.85, ease: CLOUD_EASE }}
          className="absolute inset-0 bg-gradient-to-b from-[#FAEAF0] via-[#FDF5F7] to-[#FAF1E4]"
        />

        {/* WARM RADIAL SUNLIGHT HALO BEHIND FLASK */}
        <motion.div
          initial={{ opacity: 0.7, scale: 0.85 }}
          animate={{
            opacity: isParting ? 0 : [0.7, 1, 0.8],
            scale: isParting ? 1.8 : [0.88, 1.05, 0.96],
          }}
          transition={{
            duration: isParting ? 0.8 : 1.1,
            ease: SILKY_OUT,
          }}
          className="pointer-events-none absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,253,251,0.95)_0%,rgba(250,243,227,0.75)_42%,rgba(244,210,222,0.28)_72%,transparent_100%)] blur-xl sm:h-[440px] sm:w-[440px]"
        />

        {/* ============================================================
            LAYER 3 (DEEPEST PARALLAX): DUSTY-ROSE CUMULUS CLOUD BANKS
            Moves slightly delayed & wider for cinematic atmospheric depth
            ============================================================ */}
        <motion.div
          initial={{ x: "0%", scale: 1 }}
          animate={{
            x: isParting ? "-112%" : "0%",
            scale: isParting ? 1.08 : 1,
          }}
          transition={{
            duration: baseDuration * 1.08,
            delay: isParting ? 0.1 : 0,
            ease: CLOUD_EASE,
          }}
          className="pointer-events-none absolute -inset-y-8 -left-6 w-[58vw] sm:-left-10 sm:w-[64vw] sm:min-w-[340px]"
        >
          <CloudBankSVG
            side="left"
            fillTop="#F0D0DB"
            fillBottom="#E6BAC9"
            rimColor="#FFFDFB"
            gradientId="cloudBackL"
            className="h-full w-full drop-shadow-[14px_0_28px_rgba(190,75,102,0.14)]"
          />
        </motion.div>

        <motion.div
          initial={{ x: "0%", scale: 1 }}
          animate={{
            x: isParting ? "112%" : "0%",
            scale: isParting ? 1.08 : 1,
          }}
          transition={{
            duration: baseDuration * 1.08,
            delay: isParting ? 0.1 : 0,
            ease: CLOUD_EASE,
          }}
          className="pointer-events-none absolute -inset-y-8 -right-6 w-[58vw] sm:-right-10 sm:w-[64vw] sm:min-w-[340px]"
        >
          <CloudBankSVG
            side="right"
            fillTop="#F0D0DB"
            fillBottom="#E6BAC9"
            rimColor="#FFFDFB"
            gradientId="cloudBackR"
            className="h-full w-full drop-shadow-[-14px_0_28px_rgba(190,75,102,0.14)]"
          />
        </motion.div>

        {/* ============================================================
            LAYER 2 (MID PARALLAX): SOFT BLUSH-PEARL CUMULUS CLOUDS
            ============================================================ */}
        <motion.div
          initial={{ x: "0%", y: 0, scale: 1 }}
          animate={{
            x: isParting ? "-116%" : "0%",
            y: isParting ? -14 : 0,
            scale: isParting ? 1.06 : 1,
          }}
          transition={{
            duration: baseDuration * 0.98,
            delay: isParting ? 0.05 : 0,
            ease: CLOUD_EASE,
          }}
          className="pointer-events-none absolute -inset-y-6 -left-4 w-[56vw] sm:-left-6 sm:w-[60vw] sm:min-w-[310px]"
        >
          <CloudBankSVG
            side="left"
            fillTop="#FCECF1"
            fillBottom="#F5DCE5"
            rimColor="#F7E7CE"
            gradientId="cloudMidL"
            className="h-full w-full drop-shadow-[18px_0_32px_rgba(190,75,102,0.12)]"
          />
        </motion.div>

        <motion.div
          initial={{ x: "0%", y: 0, scale: 1 }}
          animate={{
            x: isParting ? "116%" : "0%",
            y: isParting ? 14 : 0,
            scale: isParting ? 1.06 : 1,
          }}
          transition={{
            duration: baseDuration * 0.98,
            delay: isParting ? 0.05 : 0,
            ease: CLOUD_EASE,
          }}
          className="pointer-events-none absolute -inset-y-6 -right-4 w-[56vw] sm:-right-6 sm:w-[60vw] sm:min-w-[310px]"
        >
          <CloudBankSVG
            side="right"
            fillTop="#FCECF1"
            fillBottom="#F5DCE5"
            rimColor="#F7E7CE"
            gradientId="cloudMidR"
            className="h-full w-full drop-shadow-[-18px_0_32px_rgba(190,75,102,0.12)]"
          />
        </motion.div>

        {/* ============================================================
            LAYER 1 (FOREGROUND PARALLAX): SUNLIT IVORY-CREAM BILLOWS
            Fastest parting speed creating unmistakable 3D fly-through!
            ============================================================ */}
        <motion.div
          initial={{ x: "0%", scale: 1 }}
          animate={{
            x: isParting ? "-122%" : "0%",
            scale: isParting ? 1.12 : 1,
          }}
          transition={{
            duration: baseDuration * 0.9,
            delay: 0,
            ease: CLOUD_EASE,
          }}
          className="pointer-events-none absolute -inset-y-4 -left-3 w-[54vw] sm:-left-4 sm:w-[57vw] sm:min-w-[280px]"
        >
          <CloudBankSVG
            side="left"
            fillTop="#FFFDFB"
            fillBottom="#FCF4F6"
            rimColor="#E6CCA0"
            gradientId="cloudFrontL"
            className="h-full w-full drop-shadow-[22px_0_36px_rgba(59,35,43,0.1)]"
          />
        </motion.div>

        <motion.div
          initial={{ x: "0%", scale: 1 }}
          animate={{
            x: isParting ? "122%" : "0%",
            scale: isParting ? 1.12 : 1,
          }}
          transition={{
            duration: baseDuration * 0.9,
            delay: 0,
            ease: CLOUD_EASE,
          }}
          className="pointer-events-none absolute -inset-y-4 -right-3 w-[54vw] sm:-right-4 sm:w-[57vw] sm:min-w-[280px]"
        >
          <CloudBankSVG
            side="right"
            fillTop="#FFFDFB"
            fillBottom="#FCF4F6"
            rimColor="#E6CCA0"
            gradientId="cloudFrontR"
            className="h-full w-full drop-shadow-[-22px_0_36px_rgba(59,35,43,0.1)]"
          />
        </motion.div>

        {/* TWINKLING CHAMPAGNE SPARKLES ACROSS THE CLOUD STAGE */}
        {isFullOpening
          ? SPARKLE_STARS.map((star) => (
              <motion.svg
                key={star.id}
                width={star.size}
                height={star.size}
                viewBox="0 0 24 24"
                fill="none"
                style={{
                  position: "absolute",
                  top: star.top,
                  bottom: star.bottom,
                  left: star.left,
                  right: star.right,
                }}
                initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: isParting ? 0 : [0, 0.95, 0.45, 0.9],
                  scale: isParting ? 1.5 : [0.5, 1.15, 0.85, 1.1],
                  rotate: isParting ? 60 : [0, 20, -10, 15],
                }}
                transition={{
                  duration: isParting ? 0.45 : 1.0,
                  delay: isParting ? 0 : star.delay,
                  ease: "easeInOut",
                }}
              >
                <path
                  d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                  fill="#C89F65"
                />
              </motion.svg>
            ))
          : null}

        {/* ============================================================
            RADIAL ALCHEMY REACTION PULSE RING (Triggers Cloud Parting!)
            ============================================================ */}
        <motion.div
          initial={{ scale: 0.35, opacity: 0 }}
          animate={
            isParting
              ? { scale: 2.9, opacity: [0.65, 0.25, 0] }
              : { scale: 0.45, opacity: 0 }
          }
          transition={{ duration: 0.82, ease: SILKY_OUT }}
          className="pointer-events-none absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#C89F65]/65 shadow-[0_0_50px_rgba(190,75,102,0.28)]"
        />

        {/* ============================================================
            CENTERPIECE: JEWEL-CRAFTED ANIMATED CHEMISTRY FLASK & ORBITS
            ============================================================ */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 12 }}
          animate={{
            opacity: isParting ? 0 : 1,
            scale: isParting ? 1.16 : 1,
            y: isParting ? -22 : 0,
          }}
          transition={{
            duration: isParting ? 0.5 : 0.48,
            ease: CLOUD_EASE,
          }}
          className="absolute inset-0 flex flex-col items-center justify-center px-4"
        >
          <div className="relative flex items-center justify-center">
            {/* Outer Rotating Champagne Atomic Orbit */}
            <motion.svg
              width={isFullOpening ? 186 : 126}
              height={isFullOpening ? 186 : 126}
              viewBox="0 0 186 186"
              fill="none"
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute"
            >
              <ellipse
                cx="93"
                cy="93"
                rx="82"
                ry="34"
                transform="rotate(-26 93 93)"
                stroke="#C89F65"
                strokeOpacity="0.52"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <circle cx="164" cy="60" r="3.6" fill="#C89F65" />
            </motion.svg>

            {/* Counter-Rotating Rose Atomic Orbit */}
            <motion.svg
              width={isFullOpening ? 186 : 126}
              height={isFullOpening ? 186 : 126}
              viewBox="0 0 186 186"
              fill="none"
              animate={{ rotate: -360 }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute"
            >
              <ellipse
                cx="93"
                cy="93"
                rx="82"
                ry="34"
                transform="rotate(28 93 93)"
                stroke="#BE4B66"
                strokeOpacity="0.4"
                strokeWidth="1.2"
              />
              <circle cx="24" cy="58" r="3.2" fill="#BE4B66" />
            </motion.svg>

            {/* Frosted Glass Medallion */}
            <div
              className={`relative flex items-center justify-center rounded-full border border-[rgba(200,159,101,0.55)] bg-[#FFFDFB]/95 shadow-[0_20px_50px_-14px_rgba(190,75,102,0.32),inset_0_0_0_5px_rgba(252,238,242,0.65)] ${
                isFullOpening ? "h-32 w-32" : "h-22 w-22"
              }`}
            >
              {/* Animated Glass Erlenmeyer Flask + Swirl Liquid + Effervescent Vapor */}
              <svg
                width={isFullOpening ? 84 : 56}
                height={isFullOpening ? 92 : 62}
                viewBox="0 0 104 114"
                fill="none"
                className="overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="alchemyElixir"
                    x1="22"
                    y1="62"
                    x2="82"
                    y2="102"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#D96B84" />
                    <stop offset="55%" stopColor="#BE4B66" />
                    <stop offset="100%" stopColor="#C89F65" />
                  </linearGradient>
                  <clipPath id="flaskInteriorClip">
                    <path d="M41 20V44L20.5 85.5C17.8 91 21.8 97.5 28 97.5H76C82.2 97.5 86.2 91 83.5 85.5L63 44V20H41Z" />
                  </clipPath>
                </defs>

                {/* Rising Bubbling Mist Particles Above Flask Neck */}
                {FLOATING_BUBBLES.map((bubble) => (
                  <motion.circle
                    key={bubble.id}
                    cx={bubble.cx}
                    cy={38}
                    r={bubble.size}
                    fill={bubble.color}
                    initial={{ y: 20, x: 0, opacity: 0, scale: 0.4 }}
                    animate={{
                      y: [20, -28, -52],
                      x: [0, bubble.driftX, bubble.driftX * 1.4],
                      opacity: [0, 0.9, 0],
                      scale: [0.45, 1.15, 0.7],
                    }}
                    transition={{
                      duration: 1.05,
                      delay: bubble.delay,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                ))}

                {/* Glowing Animated Elixir Rising Inside the Flask */}
                <g clipPath="url(#flaskInteriorClip)">
                  <motion.path
                    d="M12 66 Q32 58 52 66 T92 66 L94 104 H10 Z"
                    fill="url(#alchemyElixir)"
                    fillOpacity="0.88"
                    initial={{ y: 34 }}
                    animate={{
                      y: isFullOpening ? [34, 4, 0, 3, 0] : [14, 0],
                      x: [0, -6, 5, 0],
                    }}
                    transition={{ duration: 1.05, ease: CLOUD_EASE }}
                  />
                  {/* Shimmering champagne foam rim */}
                  <motion.path
                    d="M18 68 Q36 62 54 68 T88 68"
                    stroke="#FAF3E3"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    initial={{ y: 34, opacity: 0 }}
                    animate={{
                      y: isFullOpening ? [34, 4, 0, 3, 0] : [14, 0],
                      opacity: 0.9,
                    }}
                    transition={{ duration: 1.05, ease: CLOUD_EASE }}
                  />
                </g>

                {/* Crisp Glass Flask Silhouette */}
                <path
                  d="M37 16H67M41.5 16V43.5L19.8 86.2C17 91.8 21.1 98.5 27.4 98.5H76.6C82.9 98.5 87 91.8 84.2 86.2L62.5 43.5V16"
                  stroke="#3B232B"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Glass Specular Reflection Line */}
                <path
                  d="M46 47L32 76"
                  stroke="#FFFDFB"
                  strokeWidth="2.6"
                  strokeOpacity="0.85"
                  strokeLinecap="round"
                />
                {/* Measurement Tick Marks on Glass */}
                <path
                  d="M62 68H68M65 76H71M68 84H73"
                  stroke="#3B232B"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* EDITORIAL BRAND REVEAL BELOW FLASK (Full Opening Mode) */}
          {isFullOpening ? (
            <div className="mt-7 text-center">
              <motion.p
                initial={{ opacity: 0, letterSpacing: "0.24em", y: 8 }}
                animate={{ opacity: 1, letterSpacing: "0.1em", y: 0 }}
                transition={{ duration: 0.65, delay: 0.12, ease: CLOUD_EASE }}
                className="font-serif text-[25px] font-bold text-[#3B232B] sm:text-[30px]"
              >
                2T CHEM CLASS
              </motion.p>

              {/* Expanding Champagne Gold Rule */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.65, delay: 0.24, ease: CLOUD_EASE }}
                className="mx-auto mt-2.5 h-[1.5px] w-36 origin-center bg-gradient-to-r from-transparent via-[#C89F65] to-transparent"
              />

              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.34, ease: CLOUD_EASE }}
                className="mt-2.5 font-sans text-[14.5px] font-bold text-[#A63A54] sm:text-[15.5px]"
              >
                Cô Huỳnh Thị Thu Thảo · Luyện thi Hóa 9, 10, 11, 12
              </motion.p>
            </div>
          ) : (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="mt-4 font-serif text-[17px] font-bold tracking-[0.08em] text-[#3B232B]"
            >
              2T CHEM CLASS
            </motion.p>
          )}
        </motion.div>
        </div>

        {/* Unobtrusive Skip Pill on Full Opening */}
        {isFullOpening && !isParting ? (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            whileHover={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            onClick={() => setPhase("parting")}
            className="pointer-events-auto absolute right-5 bottom-5 z-20 cursor-pointer rounded-full border border-[rgba(190,75,102,0.22)] bg-[#FFFDFB]/85 px-4 py-1.5 font-sans text-[12.5px] font-bold text-[#593D46] backdrop-blur-sm transition-colors hover:bg-[#FCEEF2] hover:text-[#BE4B66]"
          >
            Bỏ qua
          </motion.button>
        ) : null}
      </div>
    </AnimatePresence>
  );
}
