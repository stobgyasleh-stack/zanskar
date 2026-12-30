"use client";

import { domAnimation, LazyMotion, m, useReducedMotion } from "framer-motion";

/** One quiet movement as a photograph scrolls into view. Content is never hidden without JavaScript. */
export function Settle({ children, className }: { children: React.ReactNode; className?: string }) {
  const still = useReducedMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div className={className} initial={still ? false : { y: 28 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
        {children}
      </m.div>
    </LazyMotion>
  );
}
