# hrfashion-backend

**Stack:** Express 5.x · MongoDB 7 (native driver, no Mongoose) · TypeScript 7 (CommonJS, `module:nodenext`) · JWT verified via `jose-cjs` against better-auth JWKS endpoint · Groq (llama-3.3-70b) for AI features

## Commands

```bash
npm run dev      # tsx watch src/index.ts
npx tsc --noEmit # typecheck
npm run build    # tsc (produces dist/)
npm start        # node dist/index.js
```

No test runner configured.

## TypeScript quirks

- `verbatimModuleSyntax: true` — use `import type { X }` for type-only imports
- `module: "nodenext"` — relative imports **must** include `.js` extension (`import { x } from "./db.js"`)
- `rootDir`/`outDir` commented out — uncomment before production build
- `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `strict` all on
- `jsx: "react-jsx"` is unused (backend only); can be removed

## Source layout

```
src/
  index.ts            # Express app entry (all routes in one file, ~1589 lines)
  db.ts               # MongoClient singleton, connectDB() + getDb()
  middleware/auth.ts  # requireAuth (verifies JWT via JWKS), requireAdmin
  models/collections.ts  # Typed collection accessors
  types/index.ts      # Product, Job, Application, Interview, Review, Service, TeamMember, ChatMessage, WishlistItem
  utils/
    ai.ts             # Groq API client (askAI), 3 function tools
    indexes.ts        # MongoDB index creation
    pdf.ts            # PDF text extraction from URL
```

Entrypoint: `src/index.ts`. All API routes live in one file (products, careers, applications, wishlist, reviews, team, services, interviews, AI chat, recommendations, analytics, users, health).

## API endpoints

| Resource | Routes |
|----------|--------|
| Products | `GET /api/products` (paginated, filter: search/category/price/featured, sort: price/rating/newest), `GET /api/products/:id`, CRUD (admin) |
| Careers | `GET /api/careers` (paginated, filter: department/status), `GET /api/careers/:id`, CRUD (admin) |
| Applications | `POST /api/applications` (auth, user only), `GET /api/applications/mine`, `GET /api/applications` (admin), `PUT .../status` (admin) |
| Reviews | `GET/POST /api/products/:id/reviews`, `PATCH /api/reviews/:id`, `PUT /api/reviews/:id/like`, `DELETE /api/reviews/:id` |
| Wishlist | `GET/POST/DELETE /api/wishlist` (auth) |
| Users | `GET /api/users`, `PUT /api/users/:id/role`, `DELETE /api/users/:id` (all admin) — collection name is `"user"` |
| Team | `GET /api/team`, CRUD (admin) — sorted by `order` field |
| Services | `GET /api/services`, CRUD (admin) — sorted by `order` field |
| AI Chat | `POST /api/ai/chat`, `GET /api/ai/chat/history` (auth) |
| Interviews | `POST .../generate`, `POST .../submit`, `GET .../mine`, `GET .../application/:id`, `GET ...` (admin) |
| Recommendations | `GET /api/recommendations` (auth, AI-powered from wishlist) |
| Analytics | `GET /api/analytics/overview` (admin) |
| Health | `GET /api/health` |

## MongoDB collections

`user` (better-auth), `products`, `jobs`, `applications`, `wishlist`, `reviews`, `services`, `team`, `interviews`, `chat_messages`

AI chat saves all messages to `chat_messages` with `userId`, `sessionId`, `role`, `content`.

## Auth

- JWT tokens issued by the frontend's better-auth instance
- Backend verifies remotely via `BETTER_AUTH_JWKS_URL` (JWKS endpoint)
- `requireAuth` passes `req.user: { id, email, role }`
- `requireAdmin` checks `req.user.role === "admin"`
- Collection `"user"` stores the `role` field (default: `"user"`)

## AI

- Uses Groq API (`llama-3.3-70b-versatile`) via `src/utils/ai.ts`
- Three function tools: `searchProducts`, `searchJobs`, `getServices`
- AI Assistant chat at `/api/ai/chat` — context-aware (previous messages), tool-calling, with fallback if Groq returns `tool_use_failed`
- Interview generation and scoring both use AI with JSON-only responses
- Recommendations use AI to pick 4 products from wishlist patterns (heuristic fallback)

## Env

```env
MONGODB_URI=mongodb+srv://...
DATABASE_NAME=hr-fashion
PORT=5000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_JWKS_URL=http://localhost:3000/api/auth/jwks
CLIENT_URL=http://localhost:3000
AI_API_KEY=groq_...
```

No `.gitignore` exists — add one before committing.
