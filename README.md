# Aura-ZKP Voting System

A Zero-Knowledge Proof based voting application allowing users to vote anonymously on various polls.

## Features

-   **Multi-Poll Dashboard**: Create and vote on multiple concurrent polls.
-   **Anonymous Voting**: Uses ZKP (Groth16) to prove eligibility without revealing identity using **snarkjs**.
-   **Persistent Storage**: PostgreSQL database for polls, votes, and keys.
-   **Wallet Integration**: Connect via MetaMask/Rabby.
-   **Interactive Results**: Real-time vote visualization.

## Stack

-   **Frontend**: Next.js, Framer Motion, Tailwind CSS
-   **Backend**: Python (FastAPI), SQLAlchemy, SnarkJS (via Node.js)
-   **Database**: PostgreSQL 15
-   **ZK Circuits**: Circom, SnarkJS

## Quick Start

1.  **Environment Setup**:
    ```bash
    cp .env.example .env
    ```

2.  **Run with Docker**:
    ```bash
    docker-compose up --build
    ```
    -   Frontend: http://localhost:3000
    -   Backend: http://localhost:8000

## Seeded Content
On first run, the database is seeded with CSE-related questions:
-   Tabs vs Spaces
-   Best Systems Language
-   Vim vs Emacs
