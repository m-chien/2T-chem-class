"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { CloudCurtainTransition } from "@/components/motion/CloudCurtainTransition";
import { EDITORIAL_EASE } from "@/components/motion/StorybookMotion";

/**
 * Next.js App Router template: remounts cleanly on every route transition so
 * the 3-layer sculpted cloud veil & chemistry flask crest part gracefully to reveal the page.
 */
export default function RootTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <CloudCurtainTransition />
      <motion.div
        initial={{ opacity: 0.4, scale: 0.988, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.72, delay: 0.14, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </>
  );
}
