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
        secret: string;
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
            const message = "Sign this message to generate your Aura-ZKP identity. This will not cost gas.";
            const signature = await ethereum.request({
                method: "personal_sign",
                params: [message, address],
            });

            // Derive ZK identity from signature (deterministic)
            const commitment = generateCommitment(signature);
            const nullifier = generateNullifier(signature);
            const identity = { commitment, nullifier, secret: signature };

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
