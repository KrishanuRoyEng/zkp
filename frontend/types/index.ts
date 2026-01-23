/**
 * Type definitions for Aura-ZKP
 */

// ============ Proof Types ============

export interface Step {
    id: number;
    label: string;
    description?: string;
}

export interface ProofData {
    nullifier: string;
    commitment: string;
    merkleRoot: string;
    timestamp: number;
}

// ============ Vote Types ============

export interface VoteResult {
    option: number;
    count: number;
    label?: string;
}

export interface VoteOption {
    option: number;
    label: string;
}

// ============ Backend Types ============

export interface BackendState {
    totalVotes: number;
    results: VoteResult[];
    merkleRoot: string | null;
    registeredKeys: number;
}

export interface HealthStatus {
    status: string;
    timestamp: number;
    version?: string;
}

// ============ UI Types ============

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right' | 'center';

export interface TooltipConfig {
    id: string;
    content: string;
    position?: TooltipPosition;
    highlight?: boolean;
}

export interface OnboardingStep {
    id: string;
    title: string;
    description: string;
    targetSelector: string;
    position: TooltipPosition;
}
