# 🏙️ Smart City Mapper

A full-stack platform for citizens to report city infrastructure issues (potholes, garbage, broken lights, etc.) and for municipal admins to manage, track, and resolve them on a live map.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite |
| **Maps** | Leaflet + react-leaflet |
| **Backend** | Node.js + Express |
| **Database** | PostgreSQL |
| **ORM** | Prisma |
| **Auth** | JWT (jsonwebtoken + bcrypt) |
| **File Upload** | Multer (local storage) |

---

## 📁 Project Structure

```
smart-city-mapper/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Database models & enums
│   │   └── seed.js            # Sample data seeder
│   ├── src/
│   │   ├── config/db.js       # Prisma client
│   │   ├── middleware/
│   │   │   ├── auth.js        # JWT verification
│   │   │   └── upload.js      # Multer config
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── issueController.js
│   │   │   └── adminController.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── issues.js
│   │   │   └── admin.js
│   │   └── server.js
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── api/client.js      # Axios + JWT interceptor
│   │   ├── context/AuthContext.jsx
│   │   ├── hooks/useGeolocation.js
│   │   ├── components/Layout/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── citizen/       # Dashboard, ReportIssue, MyIssues
│   │   │   └── admin/         # AdminDashboard, AdminMap, AdminIssues, AdminAnalytics
│   │   ├── App.jsx
│   │   └── index.css          # Design system
│   └── vite.config.js
└── README.md
```

---

## 🛠️ Setup Guide (Step-by-Step)

### Prerequisites

- **Node.js** v18+ → [Download](https://nodejs.org)
- **PostgreSQL** → [Download](https://www.postgresql.org/download/) or use Docker
- **npm** (comes with Node.js)

### 1. Clone / Navigate to the project

```bash
cd smart-city-mapper
```

### 2. Set up the Database

Create a PostgreSQL database:

```bash
# Using psql CLI
psql -U postgres
CREATE DATABASE smart_city_mapper;
\q
```

Or with Docker:

```bash
docker run --name smartcity-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=smart_city_mapper -p 5432:5432 -d postgres:16
```

### 3. Configure Backend Environment

Edit `backend/.env` and update the database URL if needed:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/smart_city_mapper?schema=public"
JWT_SECRET="your-super-secret-key-change-this"
JWT_EXPIRES_IN="7d"
PORT=5000
```

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Run Database Migrations

```bash
npx prisma migrate dev --name init
```

This creates all tables in PostgreSQL based on the Prisma schema.

### 6. Seed the Database

```bash
npm run db:seed
```

This creates:
- **Admin user**: `admin@smartcity.com` / `admin123`
- **Citizen user**: `citizen@example.com` / `citizen123`
- **10 sample issues** around Mumbai

### 7. Start the Backend Server

```bash
npm run dev
```

The API will be available at `http://localhost:5000`.

### 8. Install Frontend Dependencies (new terminal)

```bash
cd frontend
npm install
```

### 9. Start the Frontend Dev Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`.

---

## 🧪 Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@smartcity.com | admin123 |
| Citizen | citizen@example.com | citizen123 |

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | — | Register new citizen |
| `POST` | `/api/auth/login` | — | Login, returns JWT |
| `GET` | `/api/auth/me` | JWT | Current user profile |
| `POST` | `/api/issues` | JWT | Report new issue (multipart) |
| `GET` | `/api/issues/my` | JWT | User's issues (with filters) |
| `GET` | `/api/issues/:id` | JWT | Single issue detail |
| `GET` | `/api/admin/issues` | Admin | All issues (with filters) |
| `PATCH` | `/api/admin/issues/:id` | Admin | Update issue status/priority |
| `GET` | `/api/admin/analytics` | Admin | Dashboard analytics |
| `GET` | `/api/health` | — | Health check |

---

## 🎨 Features

### Citizen Dashboard
- ✅ Report issues with title, description, category
- ✅ Auto-capture GPS location
- ✅ Click-on-map to pick location (Leaflet)
- ✅ Upload up to 5 images
- ✅ Track complaint status
- ✅ Filter issues by status/category

### Admin Dashboard
- ✅ Overview with stat cards
- ✅ Live map with color-coded issue markers
- ✅ Filter by status, category, priority
- ✅ Search issues
- ✅ Update status (Pending → In Progress → Resolved)
- ✅ Assign to departments
- ✅ Analytics with bar charts

---

## 📝 License

MIT
