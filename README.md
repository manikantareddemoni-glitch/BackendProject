# College Complaint Management System (CampusPulse)

A full-stack project with separate **`frontend/`** (React + Vite + Tailwind CSS + Framer Motion) and **`backend/`** (Node.js + Express + MongoDB Atlas). Every backend file maps directly to the **10 Modules of Backend Development Fundamentals** and is cleanly divided into 5 folders for a 5-student team evaluation.

---

## 1. Syllabus Module Mapping

| Module | Topic | Where It Is Implemented |
|--------|-------|-------------------------|
| **Module 1** | Node.js & Express.js Fundamentals, Modular Routing | `backend/src/server.js`, `backend/src/app.js`, `backend/src/routes/*.js` |
| **Module 2** | SQLite (not used; app uses MongoDB Atlas per requirement) | — |
| **Module 3** | RESTful APIs, `req.params`, `req.query`, Validation, Status Codes | `backend/src/middleware/validateMiddleware.js`, `backend/src/controllers/*.js` |
| **Module 4** | Registration, Login, JWT Auth, Password Hashing (`bcryptjs`) | `backend/src/controllers/authController.js`, `backend/src/utils/generateToken.js` |
| **Module 5** | Custom Middleware, RBAC, Protected Routes, Error Handling & Logging | `backend/src/middleware/authMiddleware.js`, `loggerMiddleware.js`, `errorMiddleware.js` |
| **Module 6** | File Handling (`fs`) & Async Operations (`async/await`) | `backend/src/middleware/loggerMiddleware.js`, `errorMiddleware.js` (writes `backend/logs/*.log`) |
| **Module 7** | Streams & Data Processing (`Readable` stream + `.pipe(res)`) | `exportComplaintsCSV` in `backend/src/controllers/complaintController.js` |
| **Module 8** | MongoDB Atlas, Mongoose Schemas & Models | `backend/src/config/db.js`, `backend/src/models/User.js`, `Complaint.js` |
| **Module 9** | MongoDB CRUD, Filtering, Case-Insensitive Search (`$regex`), Sorting | `backend/src/controllers/complaintController.js`, `studentController.js` |
| **Module 10** | Secure MongoDB APIs (Auth + RBAC + MongoDB Integrated) | Full `backend/src/` + `frontend/js/api.js` |

**Packages used (only core syllabus packages):** `express`, `mongoose`, `dotenv`, `bcryptjs`, `jsonwebtoken`, `cors` (+ `nodemon` for dev).

---

## 2. Folder Structure

```text
webproject term 4/
├── frontend/                        # React 18 + Vite + Tailwind + Framer Motion + Lenis
│   ├── src/
│   │   ├── pages/                   # Home, Login, Register, AdminLogin, AddComplaint, Student & Admin Dashboards
│   │   ├── components/              # Analytics charts, SlideDrawer, ConfirmModal, SegmentedTabs, ThemeToggle
│   │   ├── context/                 # AuthContext, ThemeContext, ToastContext
│   │   └── lib/api.js               # Shared fetch helper (Authorization: Bearer <token>)
│   ├── index.html
│   └── package.json
├── backend/                         # Node.js + Express + MongoDB
│   ├── src/
│   │   ├── student1_server_db/             # Student 1: server.js, app.js, db.js (Modules 1, 8)
│   │   ├── student2_auth_jwt/              # Student 2: userModel, generateToken, authController, authRoutes (Modules 4, 10)
│   │   ├── student3_middleware_logs/       # Student 3: authMiddleware, validateMiddleware, loggerMiddleware, errorMiddleware (Modules 3, 5, 6)
│   │   ├── student4_student_crud/          # Student 4: studentController, studentRoutes (Modules 1, 3, 5, 9, 10)
│   │   └── student5_complaint_crud_streams/# Student 5: complaintModel, complaintController, complaintRoutes (Modules 7, 8, 9, 10)
│   ├── .env.example                        # Template (real .env is gitignored!)
│   └── package.json
├── TEAM_GUIDE.md                           # Exact viva answers for Student 1, 2, 3, 4, and 5
└── README.md
```

---

## 3. How to Run

```powershell
# 1. Build the React frontend into frontend/dist
cd frontend
npm install
npm run build

# 2. Configure backend/.env (copy from backend/.env.example), seed admin & start server
cd ../backend
npm install
npm run seed:admin
npm run dev
```

Open **http://localhost:5000** in your browser.
*(For hot-reload frontend development, run `npm run dev` inside `frontend/` — Vite proxies `/api` to port `5000`.)*

---

## 4. API Endpoints (For Postman Testing)

> On login, the API returns `{ token, user }`. For protected routes in Postman, set header:
> `Authorization: Bearer <token>`

### Auth (`/api/auth`)
- `POST /api/auth/register` — Public (register student)
- `POST /api/auth/login` — Public (student login, returns JWT)
- `POST /api/auth/admin/login` — Public (admin login, returns JWT)
- `GET /api/auth/me` — Protected (returns logged-in user)

### Students (`/api/students`)
- `GET /api/students/me` — Student (view own profile)
- `PUT /api/students/me` — Student (update own name/roll)
- `GET /api/students?search=rahul&sort=oldest` — Admin (list/search/sort students)
- `GET /api/students/:id` — Admin (single student)
- `PUT /api/students/:id` — Admin (update student)
- `DELETE /api/students/:id` — Admin (delete student + their complaints)

### Complaints (`/api/complaints`)
- `POST /api/complaints` — Student (create complaint)
- `GET /api/complaints/my?department=WiFi&status=Pending&search=block&sort=newest` — Student (own complaints)
- `GET /api/complaints?department=WiFi&status=Pending&search=block&sort=oldest` — Admin (all complaints)
- `GET /api/complaints/export` — Admin (**Module 7 Stream**: downloads `complaints.csv`)
- `GET /api/complaints/:id` — Owner or Admin (single complaint)
- `PUT /api/complaints/:id` — Owner (edit Pending) or Admin (update status)
- `PATCH /api/complaints/:id/status` — Admin (update status)
- `DELETE /api/complaints/:id` — Owner or Admin (delete complaint)
