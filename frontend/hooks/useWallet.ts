"use client";

import { useState, useCallback, useEffect } from "react";
import { generateCommitment, generateNullifier } from "@/lib/zk";

export interface WalletState {
    address: string | null;
    isConnected: boolean;
    isConnecting: boolean;
    error: string | null;
    identity: {
        commitment: string;
        nullifier: string;
    } | null;
}

export function useWallet() {
    const [state, setState] = useState<WalletState>({
        address: null,
        isConnected: false,
        isConnecting: true, // Start as connecting to check auth
        error: null,
        identity: null,
    });

    // Auto-connect on mount
    useEffect(() => {
        const checkConnection = async () => {
            if (typeof window === "undefined" || !(window as any).ethereum) {
                setState(s => ({ ...s, isConnecting: false }));
                return;
            }

            try {
                const accounts = await (window as any).ethereum.request({
                    method: 'eth_accounts'
                });

                if (accounts && accounts.length > 0) {
                    // Found an account, try to restore session
                    // Note: In a real app we'd verify the signature/session here
                    // For now, we'll re-derive or perform a silent sign if possible
                    // However, personal_sign usually prompts. 
                    // Let's just set the address and let the user click "Connect" again 
                    // IF we need the signature. BUT, the user asked to fix "simulated identity".
                    // So we probably need to trigger the connect flow or store the identity locally.

                    // Better approach for this demo:
                    // If we have an address, we can consider them "connected" but maybe
                    // we need to re-sign for the identity.
                    // Let's check localStorage for a cached identity.

                    const cachedIdentity = localStorage.getItem(`aura_identity_${accounts[0]}`);
                    if (cachedIdentity) {
                        try {
                            const identity = JSON.parse(cachedIdentity);
                            setState({
                                address: accounts[0],
                                isConnected: true,
                                isConnecting: false,
                                error: null,
                                identity,
                            });
                            return;
                        } catch (e) {
                            console.error("Invalid cached identity");
                        }
                    }
                }
            } catch (err) {
                console.error("Auto-connect failed", err);
            }

            setState(s => ({ ...s, isConnecting: false }));
        };

        checkConnection();
    }, []);

    const connect = useCallback(async () => {
        setState((s) => ({ ...s, isConnecting: true, error: null }));

        try {
            if (typeof window === "undefined" || !(window as any).ethereum) {
                throw new Error("MetaMask not found. Please install a wallet extension.");
            }

            const ethereum = (window as any).ethereum;

            // Request accounts
            const accounts = await ethereum.request({
                method: "eth_requestAccounts",
            });

            if (!accounts || accounts.length === 0) {
                throw new Error("No accounts found");
            }

            const address = accounts[0];

            // Request signature to derive deterministic identity
            // In a real ZK app, we sign a message to get a seed for the identity
            const message = "Sign this message to generate your Aura-ZKP identity. This will not cost gas.";
            const signature = await ethereum.request({
                method: "personal_sign",
                params: [message, address],
            });

            // Derive ZK identity from signature (deterministic)
            const commitment = generateCommitment(signature);
            const nullifier = generateNullifier(signature);
            const identity = { commitment, nullifier };

            // Cache identity for auto-reconnect
            localStorage.setItem(`aura_identity_${address}`, JSON.stringify(identity));

            setState({
                address,
                isConnected: true,
                isConnecting: false,
                error: null,
                identity,
            });

            return true;
        } catch (err: any) {
            console.error("Wallet connection failed:", err);
            setState((s) => ({
                ...s,
                isConnecting: false,
                error: err.message || "Failed to connect wallet",
            }));
            return false;
        }
    }, []);

    const disconnect = useCallback(() => {
        if (state.address) {
            localStorage.removeItem(`aura_identity_${state.address}`);
        }
        setState({
            address: null,
            isConnected: false,
            isConnecting: false,
            error: null,
            identity: null,
        });
    }, [state.address]);

    return { ...state, connect, disconnect };
}
