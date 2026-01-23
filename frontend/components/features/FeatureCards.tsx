"use client";

import { motion } from "framer-motion";
import { Shield, CheckCircle2, AlertCircle } from "lucide-react";

const features = [
    {
        icon: Shield,
        title: "Zero-Knowledge Proofs",
        desc: "Your identity is never revealed. Prove membership without exposing who you are.",
    },
    {
        icon: CheckCircle2,
        title: "Verified & Auditable",
        desc: "Every vote is cryptographically verified yet completely anonymous.",
    },
    {
        icon: AlertCircle,
        title: "Double-Vote Prevention",
        desc: "Unique nullifiers ensure each member can only vote once.",
    },
];

export function FeatureCards() {
    return (
        <motion.div
            className="grid md:grid-cols-3 gap-6 mt-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
        >
            {features.map((item, i) => (
                <motion.div
                    key={i}
                    className="glass-card glass-card-hover p-6"
                    whileHover={{ y: -5 }}
                >
                    <item.icon className="w-8 h-8 text-[var(--electric-violet)] mb-4" />
                    <h3 className="font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-gray-400">{item.desc}</p>
                </motion.div>
            ))}
        </motion.div>
    );
}
