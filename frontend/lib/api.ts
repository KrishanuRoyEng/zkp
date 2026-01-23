/**
 * API client for Aura-ZKP backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = 'ApiError';
    }
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });

    if (!res.ok) {
        throw new ApiError(res.status, `API error: ${res.statusText}`);
    }

    return res.json();
}

// ============ Health ============

export async function checkHealth() {
    return fetchApi<{ status: string; timestamp: number }>('/health');
}

// ============ Registry ============

export async function getRegisteredKeys() {
    return fetchApi<{ keys: string[]; count: number }>('/registry/keys');
}

export async function getMerkleRoot() {
    return fetchApi<{ merkle_root: string | null }>('/registry/merkle-root');
}

export async function getMerklePath(commitment: string) {
    return fetchApi<{ path_elements: string[]; path_indices: number[]; root: string }>(
        `/registry/path/${commitment}`
    );
}

export async function registerKey(userId: string, publicKey: string) {
    return fetchApi<{ success: boolean; user_id?: string; error?: string }>(
        '/registry/register',
        {
            method: 'POST',
            body: JSON.stringify({ user_id: userId, public_key: publicKey }),
        }
    );
}

// ============ Voting ============

export async function submitVote(nullifier: string, proof: string, voteOption: number) {
    return fetchApi<{ success: boolean; vote_count?: number; error?: string }>(
        '/vote/submit',
        {
            method: 'POST',
            body: JSON.stringify({
                nullifier,
                proof,
                vote_option: voteOption,
            }),
        }
    );
}

export async function getVoteResults() {
    return fetchApi<{
        total_votes: number;
        results: { option: number; count: number }[];
    }>('/vote/results');
}

// ============ Proof ============

export async function requestProofGeneration(userId: string, commitment: string) {
    return fetchApi<{ status: string; message: string }>(
        '/proof/generate',
        {
            method: 'POST',
            body: JSON.stringify({ user_id: userId, commitment }),
        }
    );
}
