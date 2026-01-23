"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Loader2 } from "lucide-react";

interface CreatePollModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated: () => void;
}

export function CreatePollModal({ isOpen, onClose, onCreated }: CreatePollModalProps) {
    const [question, setQuestion] = useState("");
    const [description, setDescription] = useState("");
    const [options, setOptions] = useState<string[]>(["", ""]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const addOption = () => setOptions([...options, ""]);
    const updateOption = (idx: number, val: string) => {
        const newOpts = [...options];
        newOpts[idx] = val;
        setOptions(newOpts);
    };
    const removeOption = (idx: number) => {
        setOptions(options.filter((_, i) => i !== idx));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        const validOptions = options.filter(o => o.trim().length > 0);
        if (validOptions.length < 2) {
            alert("At least 2 options are required.");
            return;
        }

        setIsSubmitting(true);

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/polls`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    question,
                    description,
                    options: validOptions
                })
            });

            if (res.ok) {
                setQuestion("");
                setDescription("");
                setOptions(["", ""]);
                onCreated();
                onClose();
            } else {
                alert("Failed to create poll");
            }
        } catch (err) {
            alert("Error creating poll");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none p-4"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                    >
                        <div className="glass-card w-full max-w-lg p-6 pointer-events-auto max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold">Create New Poll</h2>
                                <button onClick={onClose} className="text-gray-400 hover:text-white">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Question</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-black/20 border border-[var(--glass-border)] rounded-lg p-3 focus:border-[var(--electric-violet)] outline-none"
                                        value={question}
                                        onChange={e => setQuestion(e.target.value)}
                                        placeholder="e.g. Vim or Emacs?"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Description (Optional)</label>
                                    <textarea
                                        className="w-full bg-black/20 border border-[var(--glass-border)] rounded-lg p-3 focus:border-[var(--electric-violet)] outline-none"
                                        value={description}
                                        onChange={e => setDescription(e.target.value)}
                                        placeholder="Context about the poll..."
                                        rows={2}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Options</label>
                                    <div className="space-y-2">
                                        {options.map((opt, i) => (
                                            <div key={i} className="flex gap-2">
                                                <input
                                                    type="text"
                                                    required
                                                    className="flex-1 bg-black/20 border border-[var(--glass-border)] rounded-lg p-2 focus:border-[var(--electric-violet)] outline-none text-sm"
                                                    value={opt}
                                                    onChange={e => updateOption(i, e.target.value)}
                                                    placeholder={`Option ${i + 1}`}
                                                />
                                                {options.length > 2 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeOption(i)}
                                                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addOption}
                                        className="mt-2 text-sm text-[var(--electric-violet)] hover:text-white flex items-center gap-1"
                                    >
                                        <Plus className="w-3 h-3" />
                                        Add Option
                                    </button>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="btn-primary w-full mt-6 py-3 flex justify-center"
                                >
                                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Poll"}
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
