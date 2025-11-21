"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export interface NeuralTextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  animate?: boolean;
  glow?: boolean;
}

export const NeuralText = React.forwardRef<HTMLParagraphElement, NeuralTextProps>(
  ({ className, animate = true, glow = true, children, ...props }, ref) => {
    return (
      <motion.p
        ref={ref}
        className={cn(
          "text-cyan-300 font-medium",
          glow && "drop-shadow-[0_0_8px_rgba(98,255,246,0.6)]",
          animate && "animate-pulse-neon",
          className
        )}
        initial={animate ? { opacity: 0, y: 10 } : undefined}
        animate={animate ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.5 }}
        {...props}
      >
        {children}
      </motion.p>
    );
  }
);

NeuralText.displayName = "NeuralText";


