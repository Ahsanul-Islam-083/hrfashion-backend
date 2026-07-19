# HR Fashion — Backend API

Express + TypeScript REST API powering the HR Fashion platform: product catalog, job applications, AI chat/recommendations, and an AI-driven mock interview system.

[**Frontend Repo**](https://github.com/Ahsanul-Islam-083/hrfashion-frontend)

---

## Tech Stack

- **Runtime:** Node.js + Express + TypeScript
- **Database:** MongoDB Atlas (native driver, no ORM)
- **Auth:** JWT verification via JWKS (issued by Better Auth on the frontend)
- **AI:** Groq API (Llama 3.3 70B) with function/tool calling
- **PDF Parsing:** unpdf (serverless-safe resume text extraction)

## Features

- Full CRUD REST API for Products, Careers, Applications, Wishlist, Reviews, Services, Team Members, Users
- Role-based access control (`requireAuth`, `requireAdmin` middleware)
- Analytics endpoint for admin dashboard metrics
- **AI Chat Assistant endpoint** (`/api/ai/chat`) — uses real function-calling to query live product/job/service data rather than hallucinating answers, with persisted conversation history
- **AI Recommendation endpoint** (`/api/recommendations`) — reasons over a user's wishlist to generate personalized suggestions, with a non-AI fallback for reliability
- **AI Interview system** — generates role-specific interview questions from a candidate's parsed resume + job requirements, scores submitted answers, and returns structured feedback

## Getting Started

```bash
npm install
cp .env.example .env   # fill in real values
npm run dev
```

Runs on `http://localhost:5000` (or your configured `PORT`).

## Environment Variables

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `DATABASE_NAME` | Database name |
| `PORT` | Server port |
| `BETTER_AUTH_URL` | Frontend URL (for JWT issuer/audience validation) |
| `BETTER_AUTH_JWKS_URL` | Frontend's `/api/auth/jwks` endpoint |
| `CLIENT_URL` | Frontend URL (CORS origin) |
| `AI_API_KEY` | Groq API key |

## API Overview

| Resource | Base Path |
|---|---|
| Products | `/api/products` |
| Careers | `/api/careers` |
| Applications | `/api/applications` |
| Wishlist | `/api/wishlist` |
| Reviews | `/api/products/:productId/reviews`, `/api/reviews/:id` |
| Team | `/api/team` |
| Services | `/api/services` |
| Users (admin) | `/api/users` |
| Analytics (admin) | `/api/analytics/overview` |
| AI Chat | `/api/ai/chat`, `/api/ai/chat/history` |
| Recommendations | `/api/recommendations` |
| Interviews | `/api/interviews/*` |

All protected routes require `Authorization: Bearer <JWT>`, verified against the frontend's Better Auth JWKS endpoint.

## Project Structure

```
src/
├── index.ts              # All routes (single-file Express server)
├── db.ts                 # MongoDB connection singleton
├── middleware/auth.ts     # JWT verification + role guards
├── models/collections.ts  # Typed collection getters
├── types/index.ts         # Shared TypeScript interfaces
└── utils/
    ├── ai.ts              # Groq API integration + tool-calling
    └── pdf.ts              # Resume text extraction
```
