"use client";

import * as React from "react";
import { Button, ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export interface HoloButtonProps extends ButtonProps {
  shimmer?: boolean;
}

export const HoloButton = React.forwardRef<HTMLButtonElement, HoloButtonProps>(
  ({ className, shimmer = true, children, ...props }, ref) => {
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <Button
          ref={ref}
          className={cn(
            "relative overflow-hidden border-2 border-cyan-500/50 bg-gradient-to-r from-cyan-500/10 to-cyan-600/10",
            "text-cyan-300 shadow-lg shadow-cyan-500/20",
            "hover:border-cyan-400 hover:shadow-neon-cyan hover:text-cyan-200",
            shimmer && "animate-shimmer bg-[length:200%_100%] bg-[linear-gradient(90deg,transparent_0%,rgba(98,255,246,0.3)_50%,transparent_100%)]",
            className
          )}
          {...props}
        >
          <span className="relative z-10">{children}</span>
          {shimmer && (
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
            />
          )}
        </Button>
      </motion.div>
    );
  }
);

HoloButton.displayName = "HoloButton";


