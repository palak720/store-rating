# Store Ratings – FullStack Intern Challenge

Express.js + MySQL API and a React (Vite) frontend. One login for three roles: System Administrator, Normal User, Store Owner.

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env      # set DB_PASSWORD and JWT_SECRET
npm run db:init           # creates database + tables from schema.sql
npm run db:seed           # creates the first admin (values from .env)
npm run dev               # http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev               # http://localhost:5173 (proxies /api to :5000)
```

Log in with the seeded admin (default `admin@example.com` / `Admin@12345`). Then:
1. Add a user with role **Store owner**.
2. Add a store and pick that owner.
3. Sign up a normal user from the signup page and rate the store.

## API summary
| Method | Path | Role |
|---|---|---|
| POST | /api/auth/signup, /api/auth/login | public |
| GET | /api/auth/me | any |
| PUT | /api/auth/password | any |
| GET | /api/admin/stats | admin |
| GET/POST | /api/admin/users, GET /api/admin/users/:id | admin |
| GET/POST | /api/admin/stores | admin |
| GET | /api/stores?name=&address=&sortBy=&order= | user |
| PUT | /api/stores/:id/rating  `{ "rating": 1-5 }` | user |
| GET | /api/owner/dashboard | owner |

List endpoints accept `sortBy` and `order=asc|desc`; admin lists also accept filters for name, email, address and role.

## Design notes
- Passwords hashed with bcrypt; sessions use JWT; role checks happen in middleware on the server, not just the UI.
- All SQL is parameterised; sort columns come from a whitelist.
- `ratings` has a unique (user_id, store_id) key, so submitting again updates the existing rating. A CHECK constraint enforces 1–5.
- Validation (zod on the server, matching rules on the client): name 20–60, address ≤400, password 8–16 with one uppercase and one special character, standard email.
- Public signup always creates a Normal User; only admins can create admins and store owners.
