"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Terminal, ArrowRight, CheckCircle, RefreshCw, AlertTriangle } from "lucide-react";
import { useWallet } from "@/hooks";
import { generateRandomHex } from "@/lib/zk";
import { getMerklePath } from "@/lib/api";
// @ts-ignore - snarkjs might not have types installed
import * as snarkjs from "snarkjs";

interface ProofData {
    nullifier: string;
    commitment: string;
    merkleRoot: string;
    timestamp: number;
}

interface BackendState {
    totalVotes: number;
    results: { option: number; count: number }[];
    merkleRoot: string | null;
    registeredKeys: number;
}

export function ProofDetails() {
    const [localProof, setLocalProof] = useState<ProofData | null>(null);
    const [backendBefore, setBackendBefore] = useState<BackendState | null>(null);
    const [backendAfter, setBackendAfter] = useState<BackendState | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);

    const { identity, isConnected } = useWallet();

    const addLog = (msg: string) => {
        const time = new Date().toLocaleTimeString();
        setLogs((prev) => [...prev.slice(-9), `[${time}] ${msg}`]);
    };

    const fetchBackendState = async (): Promise<BackendState> => {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const [resultsRes, merkleRes, keysRes] = await Promise.all([
            fetch(`${baseUrl}/vote/results`),
            fetch(`${baseUrl}/registry/merkle-root`),
            fetch(`${baseUrl}/registry/keys`),
        ]);

        const results = await resultsRes.json();
        const merkle = await merkleRes.json();
        const keys = await keysRes.json();

        return {
            totalVotes: results.total_votes,
            results: results.results,
            merkleRoot: merkle.merkle_root,
            registeredKeys: keys.count,
        };
    };

    const simulateProofAndVote = async () => {
        setIsLoading(true);
        setLogs([]);

        try {
            // Step 1: Capture backend state BEFORE
            addLog("📡 Fetching backend state (BEFORE)...");
            const before = await fetchBackendState();
            setBackendBefore(before);
            addLog(`✓ Before: ${before.totalVotes} votes, ${before.registeredKeys} keys`);

            // Step 2: Generate real ZK proof
            addLog("🔐 Fetching Merkle path from backend...");

            let path;
            try {
                path = await getMerklePath(identity?.commitment || "");
                addLog("✓ Got Merkle path from registry");
            } catch (e) {
                addLog("⚠️ Commitment not registered in backend. Using placeholder for demo.");
                path = {
                    path_elements: Array(20).fill("0"),
                    path_indices: Array(20).fill(0),
                    root: before.merkleRoot || "0"
                };
            }

            addLog("🔐 Generating real ZK proof with Poseidon...");

            const circuitInputs = {
                secret: identity?.secret || generateRandomHex(64),
                merkleRoot: path.root,
                pathElements: path.path_elements,
                pathIndices: path.path_indices,
                nullifierHash: identity?.nullifier || generateRandomHex(64)
            };

            const { proof, publicSignals } = await snarkjs.groth16.fullProve(
                circuitInputs,
                "/circuits/membership.wasm",
                "/circuits/membership_0000.zkey"
            );

            const proofData: ProofData = {
                nullifier: publicSignals[1], // publicSignals[1] is nullifierHash in this circuit
                commitment: identity?.commitment || generateRandomHex(64),
                merkleRoot: publicSignals[0], // publicSignals[0] is merkleRoot
                timestamp: Date.now(),
            };

            setLocalProof(proofData);
            addLog(`✓ Proof generated successfully!`);
            addLog(`✓ Nullifier: ${proofData.nullifier.slice(0, 16)}...`);

            // Step 3: Submit vote to backend
            addLog("📤 Submitting vote to backend...");
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const voteRes = await fetch(`${baseUrl}/vote/submit`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nullifier: proofData.nullifier,
                    proof: JSON.stringify(proof),
                    vote_option: Math.floor(Math.random() * 3) + 1,
                }),
            });

            const voteResult = await voteRes.json();
            if (voteResult.success) {
                addLog(`✓ Vote accepted! Total: ${voteResult.vote_count}`);
            } else {
                addLog(`✗ Vote rejected: ${voteResult.error}`);
            }

            // Step 4: Capture backend state AFTER
            addLog("📡 Fetching backend state (AFTER)...");
            await new Promise((r) => setTimeout(r, 300));
            const after = await fetchBackendState();
            setBackendAfter(after);
            addLog(`✓ After: ${after.totalVotes} votes (+${after.totalVotes - before.totalVotes})`);

            addLog("🎉 Proof verification complete!");
        } catch (err) {
            addLog(`❌ Error: ${err}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Control Panel */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-[var(--electric-violet)]" />
                    Live Proof Verification
                </h3>
                <button
                    onClick={simulateProofAndVote}
                    disabled={isLoading}
                    className="btn-primary flex items-center gap-2"
                >
                    {isLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                        <RefreshCw className="w-4 h-4" />
                    )}
                    Generate & Verify Proof
                </button>
            </div>

            {/* State Comparison */}
            <div className="grid md:grid-cols-3 gap-4">
                {/* Before State */}
                <motion.div
                    className="result-card"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="flex items-center gap-2 mb-3 text-sm text-gray-400">
                        <span className="w-3 h-3 rounded-full bg-yellow-500" />
                        Backend State (Before)
                    </div>
                    {backendBefore ? (
                        <div className="space-y-2 text-sm font-mono">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Votes:</span>
                                <span className="text-white">{backendBefore.totalVotes}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Keys:</span>
                                <span className="text-white">{backendBefore.registeredKeys}</span>
                            </div>
                            <div className="text-gray-400">
                                Merkle Root:
                                <div className="text-xs text-[var(--electric-violet-light)] break-all mt-1">
                                    {backendBefore.merkleRoot?.slice(0, 32) || "null"}...
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-sm">Run verification to capture</p>
                    )}
                </motion.div>

                {/* Arrow */}
                <div className="flex items-center justify-center">
                    <motion.div
                        animate={isLoading ? { scale: [1, 1.2, 1] } : {}}
                        transition={{ repeat: Infinity, duration: 1 }}
                    >
                        <ArrowRight className="w-8 h-8 text-[var(--electric-violet)]" />
                    </motion.div>
                </div>

                {/* After State */}
                <motion.div
                    className="result-card"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="flex items-center gap-2 mb-3 text-sm text-gray-400">
                        <span className="w-3 h-3 rounded-full bg-green-500" />
                        Backend State (After)
                    </div>
                    {backendAfter ? (
                        <div className="space-y-2 text-sm font-mono">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Votes:</span>
                                <span className="text-white">{backendAfter.totalVotes}</span>
                                {backendBefore && backendAfter.totalVotes > backendBefore.totalVotes && (
                                    <span className="text-green-500">
                                        +{backendAfter.totalVotes - backendBefore.totalVotes}
                                    </span>
                                )}
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Keys:</span>
                                <span className="text-white">{backendAfter.registeredKeys}</span>
                            </div>
                            <div className="text-gray-400">
                                Merkle Root:
                                <div className="text-xs text-[var(--electric-violet-light)] break-all mt-1">
                                    {backendAfter.merkleRoot?.slice(0, 32) || "null"}...
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-500 text-sm">Run verification to capture</p>
                    )}
                </motion.div>
            </div>

            {/* Generated Proof Data */}
            {localProof && (
                <motion.div
                    className="result-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        Generated ZK Proof Data
                    </h4>
                    <div className="grid md:grid-cols-2 gap-4 text-sm font-mono">
                        <div>
                            <span className="text-gray-400">Nullifier (prevents double vote):</span>
                            <div className="text-xs text-[var(--electric-violet-light)] break-all mt-1 p-2 bg-black/30 rounded">
                                {localProof.nullifier}
                            </div>
                        </div>
                        <div>
                            <span className="text-gray-400">Commitment (identity hidden):</span>
                            <div className="text-xs text-[var(--electric-violet-light)] break-all mt-1 p-2 bg-black/30 rounded">
                                {localProof.commitment}
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Console Log */}
            <motion.div
                className="result-card bg-black/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <h4 className="font-semibold mb-3 text-sm text-gray-400">Console Output</h4>
                <div className="font-mono text-xs space-y-1 max-h-48 overflow-y-auto">
                    <AnimatePresence>
                        {logs.length === 0 && (
                            <p className="text-gray-500">Click "Generate & Verify Proof" to start...</p>
                        )}
                        {logs.map((log, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={`${log.includes("✓") ? "text-green-400" :
                                    log.includes("✗") || log.includes("❌") ? "text-red-400" :
                                        log.includes("📡") ? "text-blue-400" :
                                            log.includes("🔐") ? "text-purple-400" :
                                                "text-gray-300"
                                    }`}
                            >
                                {log}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
