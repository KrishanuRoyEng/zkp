"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Wallet, Shield, Globe, Download, Plus, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/features";

export default function WalletGuidePage() {
    const steps = [
        {
            title: "Choose a Wallet",
            description: "We recommend Metamask or Rabby for the best experience.",
            icon: Wallet,
            content: (
                <div className="space-y-4">
                    <p className="text-gray-400">
                        A crypto wallet is your gateway to blockchain applications. It stores your digital identity and assets securely.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <a
                            href="https://metamask.io/download/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-card p-4 flex items-center gap-3 hover:bg-[var(--electric-violet)]/10 transition-colors border-glow-hover group"
                        >
                            <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center shrink-0">
                                <Globe className="w-5 h-5 text-orange-500" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-white group-hover:text-[var(--electric-violet)] transition-colors">MetaMask</h4>
                                <p className="text-xs text-gray-400">The most popular choice</p>
                            </div>
                        </a>
                        <a
                            href="https://rabby.io/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-card p-4 flex items-center gap-3 hover:bg-[var(--electric-violet)]/10 transition-colors border-glow-hover group"
                        >
                            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                                <Shield className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-white group-hover:text-[var(--electric-violet)] transition-colors">Rabby</h4>
                                <p className="text-xs text-gray-400">User-friendly security</p>
                            </div>
                        </a>
                    </div>
                </div>
            )
        },
        {
            title: "Install Extension",
            description: "Add the wallet extension to your browser.",
            icon: Download,
            content: (
                <div className="space-y-4 text-gray-400">
                    <p>
                        Current browser support includes Chrome, Firefox, Brave, and Edge.
                    </p>
                    <ol className="list-decimal list-inside space-y-2 ml-2">
                        <li>Click one of the download links above.</li>
                        <li>Select your browser type.</li>
                        <li>Click <strong>"Add to Chrome/Firefox"</strong>.</li>
                        <li>Confirm the installation in the browser popup.</li>
                    </ol>
                </div>
            )
        },
        {
            title: "Create Account",
            description: "Set up your secure recovery phrase.",
            icon: Plus,
            content: (
                <div className="space-y-4 text-gray-400">
                    <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 mb-4">
                        <h5 className="font-semibold text-yellow-500 flex items-center gap-2 mb-2">
                            <Shield className="w-4 h-4" /> Important Security Note
                        </h5>
                        <p className="text-sm">
                            Your <strong>Secret Recovery Phrase</strong> is the ONLY way to recover your funds. Never share it with anyone, not even support staff.
                        </p>
                    </div>
                    <ol className="list-decimal list-inside space-y-2 ml-2">
                        <li>Open the enhancement by clicking the fox/shield icon in your toolbar.</li>
                        <li>Select <strong>"Create a new wallet"</strong>.</li>
                        <li>Create a strong password for unlocking locally.</li>
                        <li>Write down your 12-word Secret Recovery Phrase on paper.</li>
                        <li>Verify the phrase to complete setup.</li>
                    </ol>
                </div>
            )
        },
        {
            title: "Connect to Aura",
            description: "Link your new wallet to start voting.",
            icon: CheckCircle2,
            content: (
                <div className="space-y-4">
                    <p className="text-gray-400">
                        Once your wallet is ready, return to the Aura home page and click "Connect Wallet".
                    </p>
                    <Link href="/" className="btn-primary inline-flex items-center gap-2">
                        <ArrowLeft className="w-4 h-4" />
                        Return to Voting
                    </Link>
                </div>
            )
        }
    ];

    return (
        <main className="min-h-screen bg-grid bg-glow">
            <Header />

            <div className="max-w-4xl mx-auto px-6 py-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6">
                        <ArrowLeft className="w-4 h-4" /> Back to Home
                    </Link>
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mb-4">
                        Setting Up Your Wallet
                    </h1>
                    <p className="text-xl text-gray-400">
                        A complete guide to getting started with Web3 voting.
                    </p>
                </motion.div>

                <div className="space-y-8">
                    {steps.map((step, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="glass-card p-0 overflow-hidden"
                        >
                            <div className="border-l-4 border-[var(--electric-violet)]">
                                <div className="p-6 md:p-8">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-full bg-[var(--electric-violet)]/10 flex items-center justify-center shrink-0 mt-1">
                                            <step.icon className="w-6 h-6 text-[var(--electric-violet)]" />
                                        </div>
                                        <div className="space-y-4 flex-1">
                                            <div>
                                                <h2 className="text-2xl font-semibold text-white mb-1">
                                                    {i + 1}. {step.title}
                                                </h2>
                                                <p className="text-gray-400 text-lg">{step.description}</p>
                                            </div>
                                            <div className="prose prose-invert max-w-none">
                                                {step.content}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-12 text-center p-8 rounded-2xl bg-[var(--electric-violet)]/5 border border-[var(--electric-violet)]/20"
                >
                    <h3 className="text-xl font-semibold text-white mb-2">Need more help?</h3>
                    <p className="text-gray-400 mb-6">
                        If you're stuck, you can always connect with a simulated identity to try out the voting process first.
                    </p>
                    <Link href="/" className="text-[var(--electric-violet)] hover:text-[var(--electric-violet-light)] font-medium">
                        Try Demo Mode &rarr;
                    </Link>
                </motion.div>
            </div>
        </main>
    );
}
