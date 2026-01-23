"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { PlusCircle, Loader2 } from "lucide-react";
import { Header } from "@/components/features";
import { PollCard } from "@/components/dashboard/PollCard";
import { CreatePollModal } from "@/components/dashboard/CreatePollModal";
import { OnboardingOverlay } from "@/components/ui";
import { useOnboarding } from "@/hooks";

interface Poll {
  id: number;
  question: string;
  description: string;
  options: any[];
  vote_count: number;
  created_at: number;
}

export default function Dashboard() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const onboarding = useOnboarding();

  const fetchPolls = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/polls`);
      const data: Poll[] = await res.json();

      // Fetch details for each poll to get options
      const detailedPolls = await Promise.all(data.map(async (p) => {
        const dRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/polls/${p.id}`);
        return await dRes.json();
      }));

      // Sort by ID descending (newest first)
      setPolls(detailedPolls.sort((a, b) => b.id - a.id));
    } catch (err) {
      console.error("Failed to fetch polls", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  return (
    <main className="min-h-screen bg-grid bg-glow">
      <Header onHelpClick={onboarding.restart} />

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <motion.div
          className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-4xl font-bold mb-2">
              Active <span className="text-gradient">Polls</span>
            </h1>
            <p className="text-gray-400 max-w-xl">
              Cast your vote anonymously on Computer Science topics.
              Your identity remains hidden, but your voice is counted.
            </p>
          </div>

          <button
            className="btn-primary flex items-center gap-2"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <PlusCircle className="w-5 h-5" />
            Create Poll
          </button>
        </motion.div>

        {/* Poll Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-[var(--electric-violet)]" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {polls.map((poll, i) => (
              <motion.div
                key={poll.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <PollCard
                  poll={poll}
                  onVoteSuccess={fetchPolls} // Refresh counts
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <CreatePollModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={fetchPolls}
      />

      <OnboardingOverlay
        isActive={onboarding.isActive}
        step={onboarding.step}
        currentStepIndex={onboarding.currentStep}
        totalSteps={onboarding.totalSteps}
        onNext={onboarding.next}
        onPrev={onboarding.prev}
        onComplete={onboarding.complete}
      />
    </main>
  );
}
