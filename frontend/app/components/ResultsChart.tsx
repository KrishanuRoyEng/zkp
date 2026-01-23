"use client";

import { motion } from "framer-motion";

interface VoteResult {
    option: number;
    count: number;
    label: string;
}

interface ResultsChartProps {
    results: VoteResult[];
    totalVotes: number;
}

export function ResultsChart({ results, totalVotes }: ResultsChartProps) {
    const maxCount = Math.max(...results.map((r) => r.count), 1);

    return (
        <div className="space-y-4">
            {results.map((result, index) => {
                const percentage = totalVotes > 0 ? (result.count / totalVotes) * 100 : 0;
                const barWidth = (result.count / maxCount) * 100;

                return (
                    <motion.div
                        key={result.option}
                        className="result-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.15 }}
                    >
                        <div className="flex justify-between items-center mb-3">
                            <span className="font-semibold text-white">{result.label}</span>
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-gray-400">
                                    {result.count} votes
                                </span>
                                <motion.span
                                    className="font-bold text-[var(--electric-violet-light)]"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: index * 0.15 + 0.3 }}
                                >
                                    {percentage.toFixed(1)}%
                                </motion.span>
                            </div>
                        </div>

                        <div className="result-bar">
                            <motion.div
                                className="result-bar-fill"
                                initial={{ width: 0 }}
                                animate={{ width: `${barWidth}%` }}
                                transition={{ duration: 0.8, delay: index * 0.15, ease: "easeOut" }}
                            />
                        </div>
                    </motion.div>
                );
            })}

            <motion.div
                className="mt-6 pt-6 border-t border-[var(--glass-border)] flex justify-between"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
            >
                <span className="text-gray-400">Total Verified Votes</span>
                <span className="text-2xl font-bold text-gradient">{totalVotes}</span>
            </motion.div>
        </div>
    );
}
