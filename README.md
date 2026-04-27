# Annotation Suite

A full-stack, production-grade annotation platform supporting SWE, RLHF, multilingual, and media annotation workflows.

## Architecture

```
annotation-suite/
├── frontend/        # React + TypeScript + Vite + TailwindCSS
├── backend/         # Node.js + Express + JWT Auth
├── database/        # MongoDB schemas and seed data
├── shared/          # Shared types and constants
└── docs/            # Architecture and feature documentation
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Backend
```bash
cd backend
cp .env.example .env   # fill in your values
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Features

- **Multi-modal annotation** — SWE, RLHF, Multilingual, Media (image/video/audio)
- **Role-based access** — Admin and Annotator roles with JWT auth
- **Workflow queues** — L0 (annotation) → L1 (review) pipeline
- **Time tracking** — per-task session logging and dashboard analytics
- **Customization engine** — drag-and-drop rubric and form builder
- **Dark UI** — glassmorphism design system

## Deployment

- Frontend: Vercel
- Backend: Render / Railway
- Database: MongoDB Atlas
