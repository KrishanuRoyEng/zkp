"use client";

import { useState, useCallback, useEffect } from 'react';
import { ONBOARDING_STEPS } from '@/lib/constants';
import type { OnboardingStep } from '@/types';

const STORAGE_KEY = 'aura-zkp-onboarding-complete';

export function useOnboarding() {
    const [isActive, setIsActive] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [hasCompleted, setHasCompleted] = useState(true);

    useEffect(() => {
        // Check if onboarding was completed
        const completed = localStorage.getItem(STORAGE_KEY);
        if (!completed) {
            setHasCompleted(false);
            // Auto-start onboarding for new users after a delay
            setTimeout(() => setIsActive(true), 1000);
        }
    }, []);

    const steps: OnboardingStep[] = ONBOARDING_STEPS;

    const next = useCallback(() => {
        if (currentStep < steps.length - 1) {
            setCurrentStep((s) => s + 1);
        } else {
            complete();
        }
    }, [currentStep, steps.length]);

    const prev = useCallback(() => {
        if (currentStep > 0) {
            setCurrentStep((s) => s - 1);
        }
    }, [currentStep]);

    const complete = useCallback(() => {
        setIsActive(false);
        setHasCompleted(true);
        localStorage.setItem(STORAGE_KEY, 'true');
    }, []);

    const restart = useCallback(() => {
        setCurrentStep(0);
        setIsActive(true);
    }, []);

    return {
        isActive,
        currentStep,
        totalSteps: steps.length,
        step: steps[currentStep],
        hasCompleted,
        next,
        prev,
        complete,
        restart,
    };
}
