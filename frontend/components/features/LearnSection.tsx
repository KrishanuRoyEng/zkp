"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
    Shield,
    Key,
    GitBranch,
    Lock,
    Fingerprint,
    ChevronRight,
    Lightbulb,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ZK_EXPLANATIONS } from "@/lib/constants";

const concepts = [
    {
        id: "nullifier",
        icon: Fingerprint,
        title: "Nullifier",
        subtitle: "Prevents double-voting",
        color: "#8B5CF6",
    },
    {
        id: "commitment",
        icon: Lock,
        title: "Commitment",
        subtitle: "Hides your identity",
        color: "#EC4899",
    },
    {
        id: "merkleTree",
        icon: GitBranch,
        title: "Merkle Tree",
        subtitle: "Proves membership",
        color: "#3B82F6",
    },
    {
        id: "zkProof",
        icon: Shield,
        title: "ZK Proof",
        subtitle: "Verifies without revealing",
        color: "#22C55E",
    },
];

export function LearnSection() {
    const [selectedConcept, setSelectedConcept] = useState<string | null>(null);

    const conceptData = selectedConcept
        ? ZK_EXPLANATIONS[selectedConcept as keyof typeof ZK_EXPLANATIONS]
        : null;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--electric-violet)]/10 border border-[var(--electric-violet)]/30 mb-4">
                    <Lightbulb className="w-4 h-4 text-[var(--electric-violet)]" />
                    <span className="text-sm text-[var(--electric-violet-light)]">
                        Learn the Concepts
                    </span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                    How Zero-Knowledge Voting Works
                </h2>
                <p className="text-gray-400 max-w-xl mx-auto">
                    Click on each concept below to understand how privacy is preserved
                    while maintaining vote integrity.
                </p>
            </div>

            {/* Concept Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {concepts.map((concept, i) => (
                    <motion.button
                        key={concept.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => setSelectedConcept(concept.id)}
                        className="glass-card glass-card-hover p-6 text-left group"
                    >
                        <div
                            className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                            style={{ backgroundColor: `${concept.color}20` }}
                        >
                            <concept.icon className="w-6 h-6" style={{ color: concept.color }} />
                        </div>
                        <h3 className="font-semibold text-white mb-1">{concept.title}</h3>
                        <p className="text-sm text-gray-400 mb-3">{concept.subtitle}</p>
                        <div className="flex items-center text-sm text-[var(--electric-violet)] opacity-0 group-hover:opacity-100 transition-opacity">
                            Learn more <ChevronRight className="w-4 h-4 ml-1" />
                        </div>
                    </motion.button>
                ))}
            </div>

            {/* Flow Diagram */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="glass-card p-6"
            >
                <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                    <Key className="w-5 h-5 text-[var(--electric-violet)]" />
                    The Voting Flow
                </h3>
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
                    {[
                        { label: "Your Secret", icon: "🔑" },
                        { label: "→", icon: "" },
                        { label: "Commitment", icon: "🔒" },
                        { label: "→", icon: "" },
                        { label: "Merkle Tree", icon: "🌳" },
                        { label: "→", icon: "" },
                        { label: "ZK Proof", icon: "✨" },
                        { label: "→", icon: "" },
                        { label: "Anonymous Vote", icon: "🗳️" },
                    ].map((step, i) =>
                        step.icon ? (
                            <div
                                key={i}
                                className="px-4 py-2 rounded-lg bg-[var(--background-secondary)] border border-[var(--glass-border)] flex items-center gap-2"
                            >
                                <span>{step.icon}</span>
                                <span className="text-gray-300">{step.label}</span>
                            </div>
                        ) : (
                            <span key={i} className="text-gray-500 text-lg">
                                {step.label}
                            </span>
                        )
                    )}
                </div>
            </motion.div>

            {/* Explanation Modal */}
            <Modal
                isOpen={!!selectedConcept}
                onClose={() => setSelectedConcept(null)}
                title={conceptData?.title || ""}
                size="md"
            >
                <div className="whitespace-pre-line text-gray-300 leading-relaxed">
                    {conceptData?.description}
                </div>
            </Modal>
        </div>
    );
}
