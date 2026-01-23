"use client";

import { motion } from "framer-motion";
import { Check, Circle, Loader2 } from "lucide-react";

export interface Step {
    id: number;
    label: string;
    description?: string;
}

interface StepperProps {
    steps: Step[];
    currentStep: number;
    className?: string;
}

export function Stepper({ steps, currentStep, className }: StepperProps) {
    return (
        <div className={className}>
            {steps.map((step, index) => {
                const isComplete = currentStep > step.id;
                const isActive = currentStep === step.id;
                const isPending = currentStep < step.id;

                return (
                    <div key={step.id}>
                        <motion.div
                            className="stepper-step"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <motion.div
                                className={`stepper-circle ${isComplete ? "complete" : isActive ? "active" : "pending"
                                    }`}
                                animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                                transition={{ repeat: Infinity, duration: 2 }}
                            >
                                {isComplete ? (
                                    <Check size={20} />
                                ) : isActive ? (
                                    <Loader2 size={20} className="animate-spin" />
                                ) : (
                                    <Circle size={16} />
                                )}
                            </motion.div>

                            <div className="flex-1">
                                <p
                                    className={`font-semibold ${isPending ? "text-gray-500" : "text-white"
                                        }`}
                                >
                                    {step.label}
                                </p>
                                {step.description && (
                                    <p className="text-sm text-gray-400">{step.description}</p>
                                )}
                            </div>
                        </motion.div>

                        {index < steps.length - 1 && (
                            <div
                                className={`stepper-line ${isComplete ? "complete" : "pending"}`}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
