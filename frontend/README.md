# Aura-ZKP Frontend

Production-grade Next.js 15 dashboard with "Cyber-Institutional" design aesthetic.

## Architecture

```
frontend/
├── app/                    # Next.js App Router
│   ├── components/         # Page-specific components
│   │   ├── Stepper.tsx
│   │   ├── Tabs.tsx
│   │   ├── ResultsChart.tsx
│   │   └── ProofDetails.tsx
│   ├── learn/              # Learn page (ZK explanations)
│   ├── globals.css         # Design system
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Main dashboard
├── components/             # Shared components
│   ├── ui/                 # Primitives (Modal, Tooltip, etc.)
│   └── features/           # Feature components (Header, LearnSection)
├── hooks/                  # Custom React hooks
│   ├── useBackendStatus.ts # Backend health polling
│   └── useOnboarding.ts    # Onboarding tour state
├── lib/                    # Utilities
│   ├── api.ts              # Backend API client
│   ├── constants.ts        # App constants & ZK explanations
│   ├── utils.ts            # Helper functions
│   └── zk.ts               # ZK-specific utilities
└── types/                  # TypeScript definitions
    └── index.ts
```

---

## Why This Structure?

| Directory | Purpose |
|-----------|---------|
| `app/components/` | Page-specific, not reused |
| `components/ui/` | Generic primitives (Modal, Tooltip) |
| `components/features/` | Business-logic components |
| `hooks/` | State management & side effects |
| `lib/` | Pure utilities, no React |
| `types/` | Shared TypeScript types |

---

## Design System

### "Cyber-Institutional"
Dark mode + glassmorphism + Electric Violet accents.

| Token | Value | Usage |
|-------|-------|-------|
| `--electric-violet` | `#8B5CF6` | Primary accent |
| `--background` | `#0A0A0F` | Page background |
| `--glass-bg` | `rgba(255,255,255,0.03)` | Card backgrounds |

### Key Classes
- `.glass-card` - Glassmorphism card
- `.btn-primary` - Gradient button with glow
- `.text-gradient` - Purple-pink text gradient

---

## Key Features

### Onboarding Tour
New users see a guided tour. Restart via help icon in header.
```tsx
import { useOnboarding } from '@/hooks';
const { isActive, step, next, complete } = useOnboarding();
```

### Backend Status
Auto-polling health check with visual indicator.
```tsx
import { useBackendStatus } from '@/hooks';
const { status, refresh } = useBackendStatus();
```

### ZK Explanations
Interactive modals explaining nullifiers, commitments, Merkle trees.
```tsx
import { ZK_EXPLANATIONS } from '@/lib/constants';
```

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Main dashboard (vote, results, debug) |
| `/learn` | Interactive ZK concept guide |

---

## Running

```bash
npm install
npm run dev
```

Access: http://localhost:3000
