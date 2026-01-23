"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import type { OnboardingStep } from "@/types";

interface OnboardingOverlayProps {
    isActive: boolean;
    step: OnboardingStep;
    currentStepIndex: number;
    totalSteps: number;
    onNext: () => void;
    onPrev: () => void;
    onComplete: () => void;
}

interface Rect {
    top: number;
    left: number;
    width: number;
    height: number;
}

export function OnboardingOverlay({
    isActive,
    step,
    currentStepIndex,
    totalSteps,
    onNext,
    onPrev,
    onComplete,
}: OnboardingOverlayProps) {
    const [targetRect, setTargetRect] = useState<Rect | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const updateTargetRect = useCallback(() => {
        if (!step?.targetSelector) return;

        const element = document.querySelector(step.targetSelector);
        if (element) {
            const rect = element.getBoundingClientRect();
            setTargetRect({
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
            });
        } else {
            // Fallback to center if element not found
            setTargetRect({
                top: window.innerHeight / 2 - 100,
                left: window.innerWidth / 2 - 200,
                width: 400,
                height: 200,
            });
        }
    }, [step]);

    useEffect(() => {
        if (isActive) {
            updateTargetRect();
            window.addEventListener("resize", updateTargetRect);
            window.addEventListener("scroll", updateTargetRect);

            // Allow time for animations/rendering to settle
            const timer = setTimeout(updateTargetRect, 500);

            return () => {
                window.removeEventListener("resize", updateTargetRect);
                window.removeEventListener("scroll", updateTargetRect);
                clearTimeout(timer);
            };
        }
    }, [isActive, step, updateTargetRect]);

    if (!isActive || !step) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 overflow-hidden"
            >
                {/* Spotlight Overlay */}
                {targetRect && (
                    <div className="absolute inset-0 pointer-events-none">
                        <motion.div
                            initial={false}
                            animate={{
                                top: targetRect.top,
                                left: targetRect.left,
                                width: targetRect.width,
                                height: targetRect.height,
                            }}
                            transition={{
                                type: "spring",
                                damping: 25,
                                stiffness: 120,
                            }}
                            className="absolute rounded-xl"
                            style={{
                                boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.75)",
                                border: "2px solid var(--electric-violet)",
                            }}
                        />
                    </div>
                )}

                {/* Clickable backdrop (areas outside the spotlight) - simplified as a transparent full screen here 
                    since the boxShadow handles the visual darkening. 
                    We need pointer-events-auto on the rest of the screen to block clicks, 
                    but allow clicks on the highlighted area? 
                    Actually, usually tutorials block ALL interaction except the tutorial controls.
                */}
                <div
                    className="absolute inset-0 z-[-1]"
                    onClick={onComplete}
                    aria-hidden="true"
                />

                {/* Tooltip Card */}
                {targetRect && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            // Calculate position based on available space
                            top: step.position === 'bottom'
                                ? targetRect.top + targetRect.height + 24
                                : step.position === 'top'
                                    ? 'auto'
                                    : targetRect.top,
                            bottom: step.position === 'top'
                                ? window.innerHeight - targetRect.top + 24
                                : 'auto',
                            left: ['left', 'right'].includes(step.position)
                                ? step.position === 'left'
                                    ? targetRect.left - 420 // Width + gap
                                    : targetRect.left + targetRect.width + 24
                                : targetRect.left + (targetRect.width / 2) - 200, // Center horizontally
                        }}
                        transition={{ duration: 0.3 }}
                        className="absolute w-[400px] pointer-events-auto"
                        style={{
                            maxWidth: '90vw',
                            // Adjust for edge cases where it might go off screen
                            right: step.position === 'left' && targetRect.left < 440 ? '20px' : 'auto',
                        }}
                    >
                        <div className="glass-card p-6 border-glow bg-[#0A0A0A]/95 backdrop-blur-xl">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-[var(--electric-violet)]" />
                                    <span className="text-sm text-gray-400">
                                        Step {currentStepIndex + 1} of {totalSteps}
                                    </span>
                                </div>
                                <button
                                    onClick={onComplete}
                                    className="text-gray-500 hover:text-white p-1 transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Content */}
                            <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                                {step.description}
                            </p>

                            {/* Navigation */}
                            <div className="flex items-center justify-between">
                                <button
                                    onClick={onPrev}
                                    disabled={currentStepIndex === 0}
                                    className="flex items-center gap-1 text-sm text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                >
                                    <ChevronLeft size={16} />
                                    Back
                                </button>

                                <div className="flex gap-1.5">
                                    {Array.from({ length: totalSteps }).map((_, i) => (
                                        <div
                                            key={i}
                                            className={`w-2 h-2 rounded-full transition-colors ${i === currentStepIndex
                                                ? "bg-[var(--electric-violet)] shadow-[0_0_10px_var(--electric-violet)]"
                                                : "bg-gray-700"
                                                }`}
                                        />
                                    ))}
                                </div>

                                <button
                                    onClick={currentStepIndex === totalSteps - 1 ? onComplete : onNext}
                                    className="btn-primary py-2 px-5 text-sm flex items-center gap-1"
                                >
                                    {currentStepIndex === totalSteps - 1 ? "Get Started" : "Next"}
                                    {currentStepIndex < totalSteps - 1 && (
                                        <ChevronRight size={16} />
                                    )}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </motion.div>
        </AnimatePresence>
    );
}
