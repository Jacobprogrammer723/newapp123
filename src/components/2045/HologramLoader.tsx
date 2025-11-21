"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export interface HologramLoaderProps {
  className?: string;
  size?: number;
}

export const HologramLoader: React.FC<HologramLoaderProps> = ({
  className,
  size = 48,
}) => {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <motion.div
        className="relative"
        style={{ width: size, height: size }}
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      >
        <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20" />
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-500"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <div className="absolute inset-2 rounded-full border-2 border-cyan-400/30" />
        <motion.div
          className="absolute inset-2 rounded-full border-2 border-transparent border-r-cyan-400"
          animate={{ rotate: -360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>
    </div>
  );
};


