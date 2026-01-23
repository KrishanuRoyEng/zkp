/**
 * Application constants
 */

export const VOTE_OPTIONS = [
    { option: 1, label: 'Proposal A: Increase Funding' },
    { option: 2, label: 'Proposal B: Maintain Current' },
    { option: 3, label: 'Proposal C: Reduce Allocation' },
] as const;

export const PROOF_STEPS = [
    { id: 1, label: 'Connect Wallet', description: 'Link your identity commitment' },
    { id: 2, label: 'Select Vote', description: 'Choose your voting option' },
    { id: 3, label: 'Generate Proof', description: 'Create ZK membership proof' },
    { id: 4, label: 'Submit Vote', description: 'Broadcast verified vote' },
] as const;

export const ONBOARDING_STEPS = [
    {
        id: 'welcome',
        title: 'Welcome to Aura-ZKP',
        description: 'Your privacy-preserving voting dashboard.',
        targetSelector: 'body',
        position: 'center' as const,
    },
    {
        id: 'dashboard',
        title: 'Active Polls',
        description: 'Browse active polls. Click on an option to see details.',
        targetSelector: '.grid',
        position: 'top' as const,
    },
    {
        id: 'create',
        title: 'Create Poll',
        description: 'Start your own anonymous poll here.',
        targetSelector: '.btn-primary',
        position: 'bottom' as const,
    },
    {
        id: 'wallet',
        title: 'Connect Wallet',
        description: 'Connect your wallet to cast anonymous votes.',
        targetSelector: 'header .btn-secondary',
        position: 'bottom' as const,
    },
];

export const ZK_EXPLANATIONS = {
    nullifier: {
        title: 'What is a Nullifier?',
        description: `A nullifier is a unique value derived from your secret that prevents double-voting. 
    
When you vote, your nullifier is published. If anyone tries to vote with the same secret, their nullifier will match, and the vote will be rejected.

The nullifier reveals nothing about your identity—it only proves you haven't voted before.`,
    },
    commitment: {
        title: 'What is a Commitment?',
        description: `A commitment is a cryptographic "lock" on your identity.

It's like putting your secret in a sealed envelope that everyone can see but no one can open. The commitment is stored in a Merkle tree.

When you vote, you prove you own a commitment in the tree without revealing which one.`,
    },
    merkleTree: {
        title: 'What is a Merkle Tree?',
        description: `A Merkle tree is a data structure that lets you efficiently prove membership.

All voter commitments are leaves in the tree. The "root" is a single hash summarizing all leaves.

You can prove your commitment is in the tree by providing the path from your leaf to the root—without revealing your position.`,
    },
    zkProof: {
        title: 'Zero-Knowledge Proof',
        description: `A ZK proof lets you prove something is true without revealing why.

In Aura-ZKP, you prove:
• You know a secret whose commitment is in the Merkle tree
• Your nullifier is correctly derived from that secret

The verifier learns nothing about your identity—only that your claims are valid.`,
    },
};
