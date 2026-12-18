# SkillForge AI – Industrial Learning & Repair Academy

An AI-powered industrial learning, repair training, live ESP32-CAM streaming, and equipment knowledge bank platform built for new repair technicians, factory operators, maintenance workers, and industrial trainers.

## Key Features

- **Role-Based Access Control (RBAC)**: Learner, Trainer, and Admin roles enforced on both backend REST APIs and frontend routes.
- **Industrial Knowledge Bank**: 12 industrial categories, 12 detailed machine records, 55+ components, 21+ common faults, symptom/fault-code diagnostic search (e.g., *"Conveyor belt is not moving"*), safety/LOTO rules, manuals, and FAQs.
- **Video Learning Academy**: 5 structured courses (including *Industrial Motor Maintenance* with 7 lessons), 23 lessons, chapters, playback speed, captions toggle, resume playback, and progress tracking.
- **ESP32-CAM Live Training Lab**: Configurable IP/port/endpoints, genuine connection probing (never simulated), backend MJPEG & snapshot proxy (solving CORS & HTTPS mixed-content issues), browser-side WebM recording (`MediaRecorder`), snapshots, session checklists, timestamped observations, and built-in 9-step ESP32-CAM Setup Guide.
- **Industrial Video Data Bank**: Searchable archive across 8 training categories, supporting trainer video uploads and saved ESP32-CAM recordings.
- **ForgeAI Repair Assistant**: Grounded retrieval over the verified MongoDB Knowledge Bank with optional `OPENAI_API_KEY` or `GEMINI_API_KEY` LLM enhancement, Beginner/Advanced modes, and strict LOTO/safety enforcement.
- **Interactive 3D Machine Explorer**: 5 interactive Three.js / React Three Fiber machine models (Motor, Conveyor, Hydraulic, Pneumatic, CNC) with clickable components and identification quizzes.
- **Step-by-Step Repair Simulator**: Interactive 8-step guided troubleshooting scenarios with hints, checklists, and explanations.
- **Skill Assessments & Certificates**: Timed assessments, instant grading with explanations, and Training-Completion Certificates.
- **Trainer & Admin Analytics**: Recharts visualizations, learner performance tracking, user role management, and video moderation.

## Quick Start

### 1. Environment Variables
Copy `server/.env.example` to `server/.env` and configure `MONGODB_URI`, `JWT_SECRET`, and optionally `OPENAI_API_KEY` or `GEMINI_API_KEY`.
> Note: If local MongoDB is not running at `MONGODB_URI`, the server automatically falls back to `mongodb-memory-server` and auto-seeds the industrial dataset so you can test immediately.

### 2. Install & Run Backend
```bash
cd server
npm install
npm start
```
Backend runs on `http://localhost:5000`.

### 3. Install & Run Frontend
```bash
cd client
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

### 4. Demo Accounts
- **Learner**: `learner@skillforge.ai` / `SkillForge@2026`
- **Trainer**: `trainer@skillforge.ai` / `SkillForge@2026`
- **Admin**: `admin@skillforge.ai` / `SkillForge@2026`
