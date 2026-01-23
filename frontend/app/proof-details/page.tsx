"use client";

import { motion } from "framer-motion";
import { Header } from "@/components/features"; // Ensure this path is correct
import { CheckCircle2, XCircle, Shield, Eye, Lock, Server } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip"; // Need to ensure Tooltip component exists

export default function ProofDetailsPage() {
    const systems = [
        {
            name: "Traditional Database Voting",
            icon: <Server className="w-8 h-8 text-blue-400" />,
            features: [
                { label: "Privacy", value: "Low", desc: "Admin can see who voted for what via DB logs.", icon: <XCircle className="text-red-500" /> },
                { label: "Verifiability", value: "None", desc: "User cannot prove their vote was counted correctly.", icon: <XCircle className="text-red-500" /> },
                { label: "Performance", value: "High", desc: "Simple SQL inserts are very fast.", icon: <CheckCircle2 className="text-green-500" /> },
                { label: "Double Voting", value: "Prevented", desc: "Easy to prevent via unique user ID constraints.", icon: <CheckCircle2 className="text-green-500" /> }
            ]
        },
        {
            name: "Aura-ZKP Voting",
            icon: <Shield className="w-8 h-8 text-[var(--electric-violet)]" />,
            isHighlight: true,
            features: [
                { label: "Privacy", value: "Perfect", desc: "Mathematically impossible to link identity to vote.", icon: <CheckCircle2 className="text-green-500" /> },
                { label: "Verifiability", value: "High", desc: "Anyone can verify the ZK proof validity.", icon: <CheckCircle2 className="text-green-500" /> },
                { label: "Performance", value: "Medium", desc: "Proof generation takes ~1-3s on client.", icon: <CheckCircle2 className="text-yellow-500" /> },
                { label: "Double Voting", value: "Prevented", desc: "Nullifiers prevent reuse of same identity without revealing it.", icon: <CheckCircle2 className="text-green-500" /> }
            ]
        }
    ];

    return (
        <main className="min-h-screen bg-grid bg-glow">
            <Header />

            <div className="max-w-7xl mx-auto px-6 py-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16"
                >
                    <h1 className="text-4xl font-bold mb-4">Why <span className="text-gradient">Zero-Knowledge?</span></h1>
                    <p className="text-gray-400 max-w-2xl mx-auto">
                        Compare how Aura-ZKP protects your privacy against traditional voting systems.
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-2 gap-8">
                    {systems.map((sys, i) => (
                        <motion.div
                            key={sys.name}
                            initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.2 }}
                            className={`glass-card p-8 relative overflow-hidden ${sys.isHighlight ? 'border-[var(--electric-violet)]/50' : 'border-gray-800'}`}
                        >
                            {sys.isHighlight && (
                                <div className="absolute top-0 right-0 bg-[var(--electric-violet)] text-white text-xs px-3 py-1 rounded-bl-lg font-bold">
                                    RECOMMENDED
                                </div>
                            )}

                            <div className="flex items-center gap-4 mb-8">
                                <div className={`p-3 rounded-full bg-opacity-10 ${sys.isHighlight ? 'bg-[var(--electric-violet)]' : 'bg-blue-500'}`}>
                                    {sys.icon}
                                </div>
                                <h2 className="text-2xl font-bold">{sys.name}</h2>
                            </div>

                            <div className="space-y-6">
                                {sys.features.map((feat, j) => (
                                    <div key={j} className="flex items-start justify-between group">
                                        <div className="flex items-center gap-3">
                                            {feat.icon}
                                            <span className="text-gray-300 font-medium">{feat.label}</span>
                                        </div>

                                        <Tooltip content={feat.desc}>
                                            <span className={`px-3 py-1 rounded-full text-sm font-bold cursor-help transition-all
                                                ${feat.value === "Perfect" || feat.value === "High" ? "bg-green-500/10 text-green-400 hover:bg-green-500/20" :
                                                    feat.value === "Low" || feat.value === "None" ? "bg-red-500/10 text-red-400 hover:bg-red-500/20" :
                                                        "bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20"}`}
                                            >
                                                {feat.value}
                                            </span>
                                        </Tooltip>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </main>
    );
}
