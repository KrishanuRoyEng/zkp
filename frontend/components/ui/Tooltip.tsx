"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, HelpCircle } from "lucide-react";

interface TooltipProps {
    content: string;
    children: React.ReactNode;
    position?: "top" | "bottom" | "left" | "right";
}

export function Tooltip({ content, children, position = "top" }: TooltipProps) {
    const [isVisible, setIsVisible] = React.useState(false);

    const positionClasses = {
        top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
        bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
        left: "right-full top-1/2 -translate-y-1/2 mr-2",
        right: "left-full top-1/2 -translate-y-1/2 ml-2",
    };

    return (
        <div
            className="relative inline-flex"
            onMouseEnter={() => setIsVisible(true)}
            onMouseLeave={() => setIsVisible(false)}
        >
            {children}
            <AnimatePresence>
                {isVisible && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={`absolute z-50 ${positionClasses[position]}`}
                    >
                        <div className="bg-[var(--background-secondary)] border border-[var(--glass-border)] rounded-lg px-3 py-2 text-sm text-gray-300 max-w-xs shadow-xl">
                            {content}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

interface InfoButtonProps {
    onClick: () => void;
    size?: number;
}

export function InfoButton({ onClick, size = 16 }: InfoButtonProps) {
    return (
        <button
            onClick={onClick}
            className="text-gray-500 hover:text-[var(--electric-violet)] transition-colors p-1 rounded-full hover:bg-[var(--electric-violet)]/10"
            aria-label="More info"
        >
            <HelpCircle size={size} />
        </button>
    );
}
