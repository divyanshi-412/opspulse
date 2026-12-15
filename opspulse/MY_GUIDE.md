# Your plan to get selected — Frigga Cloud assessment

Deadline: **72 hours from Tue 15 Dec, 2:20 PM** → submit by **Fri 18 Dec, ~2:00 PM** (aim for Thu night).

## What they actually grade
| Weight | What | Where you win it |
|---|---|---|
| 25% | Technical implementation | OpsPulse: auth, state machine, aggregation |
| 20% | Code quality | Layered structure already in place. Keep commits clean |
| 15% | Problem solving | Explain *why* in README (design choices) |
| **15%** | **Code0 usage** | **Real, honest, documented use. Do not skip** |
| 10% | Functionality & testing | `npm test` green + manual run-through |
| 10% | GitHub + docs | Screenshots, clear README, many small commits |
| 5% | **Independent understanding** | They will quiz you. See bottom |

## Do this, in order
**Day 1 (today)**
1. Install Code0 (VS Code → Extensions → search "Code0" by *frigga*, or open the link in the email).
2. Install Node 18+, MongoDB (or `docker compose up -d`).
3. `cd server && npm install && npm test` — fix anything that fails (I could not run `npm install` in my workspace, so the code was syntax-checked but **not executed**. Treat the first run as a debugging exercise).
4. `cd client && npm install && npm run dev`. Click through every flow.
5. Make a **public GitHub repo** and commit in small steps (e.g. `feat: auth`, `feat: incidents API`, `test: ...`). One giant commit looks bad.

**Day 2 — use Code0 for real (this is 15%)**
Use it on ~5 genuine tasks and screenshot each. Good ones for this codebase:
- Ask it to **explain** `incidentController.addUpdate` and the transition map → compare with your own reading.
- Have it **write extra tests** (e.g. `PATCH /incidents/:id`, service update) → run them, fix what's wrong.
- **Debug** a real error you hit (a bug you actually found).
- **Refactor** something (e.g. extract a shared `populateIncident` helper or add loading skeletons).
- Add a **small feature** with it (e.g. "assignee" field, or CSV export) and review every line.

For each, write down: *prompt → what it gave → what you changed/verified → result*. Include one case where Code0 was wrong or you corrected it — that proves independent thinking.

**Day 3 — polish and submit**
1. Add 3–4 screenshots (`docs/`) + short screen recording. Seed data first: `npm run seed`.
2. Fill the README Code0 table and AI section **in your own voice**.
3. Optional: deploy (Render/Railway for API, Vercel for client, MongoDB Atlas) and add the live link. Not required.
4. Check the repo is **public**, `.env` is **not** committed, README renders.
5. Reply to career@frigga.cloud: repo link, demo link, one-line summary, Code0 mention.

## Make it yours (very important)
They state AI code you can't explain "will not be considered successful". Before submitting, make **one change yourself** (rename the project, add an `assignee` field, change the dashboard) and be able to say why.

## Questions to be able to answer
- Why separate `app.js` and `server.js`? *(testing without a port)*
- How does JWT auth work end-to-end here? Where is the token stored, what are the trade-offs?
- Why does login return the same error for bad email and bad password? *(user enumeration)*
- What does `asyncHandler` do and why is it needed in Express 4?
- Why escape the search string before building a RegExp? *(ReDoS / injection)*
- How is MTTR computed? *(Mongo `$avg` of `resolvedAt - createdAt`)*
- Why validate on both client and server?
- What would you add with more time? *(roles, websockets, refresh tokens, CI, indexes review)*

## Optional extras that impress (only if time)
- GitHub Actions workflow running `npm test`
- Dockerfile for the server
- Deploy + live link
