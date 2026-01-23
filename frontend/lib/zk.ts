/**
 * ZK-specific utility functions
 */

/**
 * Generate a random hex string (simulates cryptographic output)
 */
export function generateRandomHex(length: number): string {
    return Array.from({ length }, () =>
        Math.floor(Math.random() * 16).toString(16)
    ).join('');
}

/**
 * Simulate commitment generation from secret
 * In production: use Poseidon hash
 */
export function generateCommitment(secret: string): string {
    // Simulated - in production use actual Poseidon hash
    return generateRandomHex(64);
}

/**
 * Simulate nullifier generation from secret
 * In production: use Poseidon hash with domain separator
 */
export function generateNullifier(secret: string): string {
    // Simulated - in production use actual Poseidon hash
    return generateRandomHex(64);
}

/**
 * Format a hex string for display (truncate with ellipsis)
 */
export function formatHex(hex: string, maxLength = 16): string {
    if (hex.length <= maxLength) return hex;
    return `${hex.slice(0, maxLength)}...`;
}

/**
 * Calculate percentage with optional decimal places
 */
export function calculatePercentage(
    value: number,
    total: number,
    decimals = 1
): string {
    if (total === 0) return '0';
    return ((value / total) * 100).toFixed(decimals);
}
