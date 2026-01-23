"use client";

import { motion } from "framer-motion";
import { Shield, RefreshCw, HelpCircle, Wallet, LogOut, BookOpen } from "lucide-react";
import Link from "next/link";
import { useBackendStatus, useWallet } from "@/hooks";
import { formatHex } from "@/lib/zk";

interface HeaderProps {
    onHelpClick?: () => void;
}

export function Header({ onHelpClick }: HeaderProps) {
    const { status, refresh } = useBackendStatus();
    const { isConnected, address, connect, disconnect, isConnecting } = useWallet();

    return (
        <header className="border-b border-[var(--glass-border)] bg-[var(--background-secondary)]/50 backdrop-blur-md sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                {/*Back to Home*/}
                <Link href="/">
                    {/* Logo */}
                    <div className="flex items-center gap-3">
                        <motion.div
                            className="p-2 rounded-lg bg-[var(--electric-violet)]/20"
                            animate={{ rotate: [0, 360] }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        >
                            <Shield className="w-6 h-6 text-[var(--electric-violet-light)]" />
                        </motion.div>
                        <div>
                            <span className="text-xl font-bold text-gradient">Aura-ZKP</span>
                            <span className="hidden sm:inline text-xs text-gray-500 ml-2">
                                Zero-Knowledge Voting
                            </span>
                        </div>
                    </div>
                </Link>

                {/* Right section */}
                <div className="flex items-center gap-4">
                    {/* Backend status */}
                    <button
                        onClick={refresh}
                        className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
                    >
                        {status === "checking" ? (
                            <RefreshCw className="w-3 h-3 animate-spin text-gray-400" />
                        ) : status === "online" ? (
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        ) : (
                            <span className="w-2 h-2 rounded-full bg-red-500" />
                        )}
                        <span className="text-gray-400 hidden sm:inline">
                            {status === "checking"
                                ? "Checking..."
                                : status === "online"
                                    ? "Backend Online"
                                    : "Backend Offline"}
                        </span>
                    </button>

                    {/* Help button */}
                    {onHelpClick && (
                        <button
                            onClick={onHelpClick}
                            className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                            title="Start Tour"
                        >
                            <HelpCircle className="w-5 h-5" />
                        </button>
                    )}

                    {/* Comparison Link */}
                    <Link
                        href="/proof-details"
                        className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                        title="ZKP Comparison"
                    >
                        <Shield className="w-5 h-5" />
                    </Link>

                    {/* Wallet Guide Link */}
                    <Link
                        href="/wallet-guide"
                        className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                        title="Wallet Guide"
                    >
                        <BookOpen className="w-5 h-5" />
                    </Link>

                    {/* Connect Wallet */}
                    {isConnected && address ? (
                        <div className="flex items-center gap-2">
                            <div className="hidden sm:block text-right">
                                <div className="text-xs text-gray-400">Connected</div>
                                <div className="text-sm font-mono text-[var(--electric-violet-light)]">
                                    {formatHex(address)}
                                </div>
                            </div>
                            <button
                                onClick={disconnect}
                                className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-red-400 transition-colors"
                                title="Disconnect"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={connect}
                            disabled={isConnecting}
                            className="btn-secondary text-sm flex items-center gap-2"
                        >
                            <Wallet className="w-4 h-4" />
                            {isConnecting ? "Connecting..." : "Connect Wallet"}
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}
