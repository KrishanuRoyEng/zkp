import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LearnSection } from "@/components/features/LearnSection";

export const metadata: Metadata = {
    title: "Learn | Aura-ZKP",
    description: "Learn how Zero-Knowledge Proofs enable private voting",
};

export default function LearnPage() {
    return (
        <main className="min-h-screen bg-grid bg-glow">
            {/* Simple Header */}
            <header className="border-b border-[var(--glass-border)] bg-[var(--background-secondary)]/50 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Dashboard
                    </Link>
                </div>
            </header>

            {/* Content */}
            <div className="max-w-5xl mx-auto px-6 py-12">
                <LearnSection />
            </div>
        </main>
    );
}
