"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Vote as VoteIcon, BarChart3, Loader2 } from "lucide-react";
import { useWallet } from "@/hooks";
import { generateRandomHex } from "@/lib/zk"; // Or real ZK logic

interface Option {
    id: number;
    text: string;
}

interface Poll {
    id: number;
    question: string;
    description: string;
    options: Option[];
    vote_count: number;
}

interface PollCardProps {
    poll: Poll;
    onVoteSuccess: () => void;
}

export function PollCard({ poll, onVoteSuccess }: PollCardProps) {
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isVoting, setIsVoting] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const [results, setResults] = useState<Record<number, number>>({});

    const { isConnected, identity, connect } = useWallet();

    const fetchResults = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/vote/results/${poll.id}`);
            const data = await res.json();
            const map: Record<number, number> = {};
            data.results.forEach((r: any) => map[r.option_id] = r.count);
            setResults(map);
        } catch (err) {
            console.error(err);
        }
    };

    // Auto-fetch results on load
    useEffect(() => {
        fetchResults();
    }, [poll.id]);

    const handleVote = async () => {
        if (!selectedOption) return;

        if (!isConnected) {
            if (confirm("Please connect your wallet first.")) {
                connect();
            }
            return;
        }

        setIsVoting(true);

        try {
            // Simulate proof generation delay
            await new Promise(r => setTimeout(r, 1500));

            const proof = JSON.stringify({
                pi_a: ["0", "0", "0"],
                pi_b: [["0", "0"], ["0", "0"], ["0", "0"]],
                pi_c: ["0", "0", "0"],
                protocol: "groth16",
                curve: "bn128"
            });

            // Use real identity or fallback
            // Note: Since backend now validates nullifier per POLL, 
            // we should ideally use a deterministic nullifier derived from (identity + poll_id).
            // For this demo, let's assume the nullifier is just the identity's nullifier + poll_id hash?
            // Or just append string.
            const nullifier = identity?.nullifier
                ? `${identity.nullifier}_poll_${poll.id}`
                : generateRandomHex(64);

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/vote/submit`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    poll_id: poll.id,
                    option_id: selectedOption,
                    nullifier: nullifier,
                    proof: "simulated_" + generateRandomHex(16) // Backend fallback
                })
            });

            const data = await res.json();
            if (data.success) {
                await fetchResults();
                setShowResults(true);
                onVoteSuccess();
            } else {
                alert("Vote failed: " + data.error);
            }
        } catch (e) {
            alert("Error submitting vote");
        } finally {
            setIsVoting(false);
        }
    };

    const totalVotes = Object.values(results).reduce((a, b) => a + b, 0);

    return (
        <motion.div
            className="glass-card p-6 flex flex-col h-full relative overflow-hidden group"
            whileHover={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
            {/* Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--electric-violet)]/5 to-[var(--neon-blue)]/5 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="relative z-10 flex flex-col flex-grow">
                <h3 className="text-xl font-bold mb-2 line-clamp-2">{poll.question}</h3>
                <p className="text-gray-400 text-sm mb-6 line-clamp-3 flex-grow">{poll.description}</p>

                <div className="space-y-3 mb-6">
                    {poll.options.map((opt) => {
                        const count = results[opt.id] || 0;
                        const percent = totalVotes > 0 ? (count / totalVotes) * 100 : 0;

                        return (
                            <div key={opt.id} className="relative">
                                {/* Result Bar (Background) */}
                                {showResults && (
                                    <motion.div
                                        className="absolute inset-0 bg-[var(--electric-violet)]/20 rounded-lg"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${percent}%` }}
                                        transition={{ duration: 0.5 }}
                                    />
                                )}

                                <button
                                    onClick={() => !showResults && setSelectedOption(opt.id)}
                                    disabled={showResults || isVoting}
                                    className={`w-full relative z-10 p-3 rounded-lg border text-left transition-all flex justify-between items-center ${selectedOption === opt.id && !showResults
                                            ? "border-[var(--electric-violet)] bg-[var(--electric-violet)]/10"
                                            : "border-[var(--glass-border)] hover:border-[var(--electric-violet)]/50"
                                        }`}
                                >
                                    <span className="font-medium">{opt.text}</span>
                                    {showResults && (
                                        <motion.span
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="text-xs font-mono font-bold"
                                        >
                                            {count} ({Math.round(percent)}%)
                                        </motion.span>
                                    )}
                                </button>
                            </div>
                        );
                    })}
                </div>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-[var(--glass-border)]">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <BarChart3 className="w-4 h-4" />
                        <span>{totalVotes} votes</span>
                    </div>

                    {!showResults ? (
                        <button
                            onClick={handleVote}
                            disabled={!selectedOption || isVoting}
                            className={`btn-primary px-6 py-2 flex items-center gap-2 ${!selectedOption ? "opacity-50 cursor-not-allowed" : ""
                                }`}
                        >
                            {isVoting ? <Loader2 className="w-4 h-4 animate-spin" /> : <VoteIcon className="w-4 h-4" />}
                            Vote
                        </button>
                    ) : (
                        <div className="flex items-center gap-2 text-green-500 font-medium">
                            <CheckCircle2 className="w-5 h-5" />
                            Voted
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
