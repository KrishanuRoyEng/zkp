"use client";

import { motion } from "framer-motion";
import { Header } from "@/components/features";
import { CheckCircle2, XCircle, Shield, Server, ArrowRight, Lock, Database, Key } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import { AccordionItem } from "@/components/ui/Accordion";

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
                        A deep dive into how Aura-ZKP protects your privacy while ensuring election integrity.
                    </p>
                </motion.div>

                {/* Comparison Cards */}
                <div className="grid md:grid-cols-2 gap-8 mb-20">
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

                {/* Data Comparison Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mb-20"
                >
                    <h2 className="text-3xl font-bold mb-8 text-center">What is actually stored?</h2>

                    <div className="glass-card overflow-hidden">
                        <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10">
                            {/* Traditional Data */}
                            <div className="p-8">
                                <div className="flex items-center gap-3 mb-6">
                                    <Database className="w-6 h-6 text-blue-400" />
                                    <h3 className="text-xl font-bold text-blue-400">Traditional Database</h3>
                                </div>
                                <div className="space-y-4 font-mono text-sm">
                                    <div className="bg-black/30 p-4 rounded-lg border border-red-500/30">
                                        <div className="text-gray-500 mb-2">// users_table</div>
                                        <div>id: <span className="text-yellow-300">"user_42"</span></div>
                                        <div>name: <span className="text-green-300">"Alice Smith"</span></div>
                                        <div>has_voted: <span className="text-blue-300">true</span></div>
                                    </div>

                                    <div className="bg-black/30 p-4 rounded-lg border border-red-500/30">
                                        <div className="text-gray-500 mb-2">// votes_table</div>
                                        <div>user_id: <span className="text-yellow-300">"user_42"</span> <span className="text-red-400 text-xs ml-2">← LINKS IDENTITY</span></div>
                                        <div>poll_id: <span className="text-purple-300">1</span></div>
                                        <div>choice: <span className="text-green-300">"Option A"</span></div>
                                    </div>
                                </div>
                            </div>

                            {/* ZKP Data */}
                            <div className="p-8 bg-[var(--electric-violet)]/5">
                                <div className="flex items-center gap-3 mb-6">
                                    <Lock className="w-6 h-6 text-[var(--electric-violet)]" />
                                    <h3 className="text-xl font-bold text-[var(--electric-violet)]">Aura-ZKP Storage</h3>
                                </div>
                                <div className="space-y-4 font-mono text-sm">
                                    <div className="bg-black/30 p-4 rounded-lg border border-green-500/30">
                                        <div className="text-gray-500 mb-2">// No user table. Only commitments.</div>
                                        <div className="text-gray-400">commitment: <span className="text-gray-500">0x2a9d...f7b1</span></div>
                                    </div>

                                    <div className="bg-black/30 p-4 rounded-lg border border-green-500/30">
                                        <div className="text-gray-500 mb-2">// votes_contract</div>
                                        <div>nullifier: <span className="text-yellow-300">0x8f3b...c2e9</span> <span className="text-green-400 text-xs ml-2">← UNIQUE BUT ANONYMOUS</span></div>
                                        <div>proof: <span className="text-gray-500">[0x1d4a..., 0xabc2...]</span></div>
                                        <div>public_signals: <span className="text-gray-500">[root, nullifier_hash]</span></div>
                                        <div>choice: <span className="text-green-300">"Option A"</span></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Project Flow & FAQ */}
                <div className="grid md:grid-cols-2 gap-12">
                    {/* Project Flow */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                            <Key className="w-6 h-6 text-[var(--electric-violet)]" />
                            How Aura-ZKP Works
                        </h2>
                        <div className="space-y-6">
                            <div className="flex gap-4">
                                <div className="flex flex-col items-center">
                                    <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">1</div>
                                    <div className="w-0.5 h-full bg-blue-500/20 my-2"></div>
                                </div>
                                <div className="pb-8">
                                    <h3 className="font-bold text-lg mb-2">Identity Commitment</h3>
                                    <p className="text-gray-400 text-sm">
                                        When you connect, we generate a <span className="text-white">Secret</span> and a <span className="text-white">Nullifier</span> locally.
                                        We hash them to create a <span className="text-white">Commitment</span> which is added to the Merkle Tree.
                                        <br /><br />
                                        <span className="font-mono text-xs bg-black/50 p-1 rounded">Commitment = Hash(Secret, Nullifier)</span>
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex flex-col items-center">
                                    <div className="w-8 h-8 rounded-full bg-[var(--electric-violet)]/20 text-[var(--electric-violet)] flex items-center justify-center font-bold">2</div>
                                    <div className="w-0.5 h-full bg-[var(--electric-violet)]/20 my-2"></div>
                                </div>
                                <div className="pb-8">
                                    <h3 className="font-bold text-lg mb-2">Proof Generation</h3>
                                    <p className="text-gray-400 text-sm">
                                        When voting, your browser generates a <span className="text-white">Zero-Knowledge Proof</span>.
                                        This proves you know a Secret corresponding to a Commitment in the tree, without revealing <i>which</i> commitment it is.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="flex flex-col items-center">
                                    <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center font-bold">3</div>
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg mb-2">Nullifier Verification</h3>
                                    <p className="text-gray-400 text-sm">
                                        The <span className="text-white">Nullifier Hash</span> is public. If you try to vote again, the same Nullifier Hash is generated.
                                        The contract rejects duplicates, preventing double-voting while maintaining total anonymity.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* FAQ */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
                        <AccordionItem title="Can the admin see my vote?">
                            <p>No. The admin only sees a Zero-Knowledge Proof and a Nullifier Hash. Neither of these can be reversed to reveal your original Secret or Identity.</p>
                        </AccordionItem>
                        <AccordionItem title="What if I lose my secret?">
                            <p>If you lose your local storage (clear cache), you lose your identity "key". You would need to re-register. In a real-world scenario, you would back up your key phrase.</p>
                        </AccordionItem>
                        <AccordionItem title="How is double-voting prevented?">
                            <p>Every Secret is mathematically linked to a unique Nullifier. You cannot generate a valid proof without revealing this Nullifier. If the Nullifier has been seen before, the vote is rejected.</p>
                        </AccordionItem>
                        <AccordionItem title="Is this slower than normal voting?">
                            <p>Slightly. Generating the cryptographic proof takes about 1-3 seconds on your device. This is the trade-off for mathematical privacy guarantees.</p>
                        </AccordionItem>
                        <AccordionItem title="What cryptographic curve is used?">
                            <p>We use the <b>BN254</b> curve and the <b>Groth16</b> proving system, which is standard for Ethereum-based ZK applications (efficient verification).</p>
                        </AccordionItem>
                    </motion.div>
                </div>
            </div>
        </main>
    );
}
