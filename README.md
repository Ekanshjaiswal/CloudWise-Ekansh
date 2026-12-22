# CloudWise

## 1. Project overview
CloudWise — cloud cost advisor. Name and roll number: fill in. Problem 2.

## 2. System parameters
See `config.js`: target 70%, minimum 1, delay 1 hour, 720 hours/month and fictional ABES rates.

## 3. Technical architecture
Browser → Express static UI and REST API → PostgreSQL (Neon or Supabase). Host the Node service on Render Free; use a free Postgres database. Render is a managed application hosting platform (PaaS); the browser consumes the application as SaaS. Database stores scenarios persistently. No session state on the server.

## 4. Proof of zero cost
Use free tiers only. After deployment, truthfully confirm which services you used, that no card was entered and no paid plan started. Never commit credentials.

## 5. Scaling to 800 users
Concurrent requests can exhaust the free service's CPU, connections or database capacity. Use stateless instances, a bounded connection pool, caching and rate limiting; scale instances and database capacity if needed. Free tiers have limits; this is not a guarantee of 800 concurrent users.

## 6. Setup and API
Install Node.js 18+ and run `npm install`, then `npm start`. Open http://localhost:3000. Set environment variables in the shell or hosting dashboard (this app does not automatically load .env): DATABASE_URL (Postgres connection string), ROLL_NO, COMMIT_HASH (or VERCEL_GIT_COMMIT_SHA), PORT, optional DB_SSL=false for local non-TLS Postgres. The database table is created on first scenario request; the database user needs CREATE permission. Without DATABASE_URL, estimates work but saving does not.

- GET /health: roll_no, problem, commit.
- POST /api/estimate: JSON `{ "users": 500, "storage": 100, "transfer": 50, "os": false, "campus": false, "traffic": [10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10] }`. Returns recommendation, costs and simulation.
- POST /api/scenarios: same JSON; returns ID.
- GET /api/scenarios/:id: saved workload and estimate.
- GET /scenario/:id: shareable scenario page.

Assumptions: daily traffic repeats 30 times. Select smallest single VM size meeting peak at 70% or Large with multiple instances. Initial hour is pre-provisioned; scale up takes one hour, scale down is immediate. Breach means traffic exceeds active raw capacity. On-premise is one server and unavailable if peak exceeds its 70% target. Storage and transfer are added to each option. SaaS capacity is unlimited. Rules choose IaaS for OS control, otherwise PaaS; private for campus-only, otherwise public. No authentication: saved scenarios are accessible to anyone with the link; use non-sensitive test data only.

## 7. Important links
Add deployed frontend, /health, GitHub and demo video URLs. Add architecture diagram separately.

## 8. Declaration
Fill in honestly: individual work and AI tools used, including assistance with this starter. Understand and test all code before presenting.

## Deployment
Push to your own public GitHub repository. On Render create a free Web Service, build command `npm install`, start command `npm start`. Set environment variables in the dashboard, connect a free Neon or Supabase Postgres database and set DATABASE_URL. Verify /health, save and reopen a scenario, and test the live URL. Do not enter payment details. If a service requires a card, stop and use another approved free option. Keep the service live for seven days after the deadline, following the assessment rules. Do not deploy or commit after the deadline for the assessed submission. This starter was created after the stated deadline; use it for learning or with faculty permission, not as a claim of on-time work.

## Scope
Core features are implemented; bonus PDF export, mixed-plan optimization and AI input are not included. Test thoroughly before use. Public scenario links are intentionally shareable; do not enter sensitive data.
