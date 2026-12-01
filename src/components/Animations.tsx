"use client";

import { MotionConfig } from "motion/react";

/** Animations réduites si l'utilisateur l'a demandé (prefers-reduced-motion). */
export function Animations({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
