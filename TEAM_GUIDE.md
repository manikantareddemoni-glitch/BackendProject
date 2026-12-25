# Team Contribution & Viva Guide (5 Students)

This project's explainable backend code inside `backend/src/` is divided cleanly into **5 folders** — one for each student. Every file header also shows its **Owner**, **Syllabus Module(s)**, and **purpose**.

Unnecessary runtime/secret files (`node_modules`, `package-lock.json`, `.env`, `.gitignore`, `logs`, `scripts`, `.vscode`) are hidden in VS Code via `.vscode/settings.json` so evaluators only see your clean syllabus code.

> **Important:** Do NOT delete those hidden files — Node.js still needs them to run the project. You can always view any hidden file using `Ctrl+P` in VS Code if needed.

---

## Student 1 — Server Setup, Express & MongoDB Connection
**Folder:** `backend/src/student1_server_db/`
**Syllabus Modules:** Module 1 (Node.js & Express Fundamentals), Module 8 (MongoDB & Mongoose Connection)

**Files to open and explain:**
1. `server.js` — Loads `.env` variables using `dotenv`, connects to MongoDB first, and then starts the Express server on `PORT`.
2. `db.js` — Connects to MongoDB Atlas with `mongoose.connect(process.env.MONGODB_URI)` inside `try/catch` (credentials are never hardcoded).
3. `app.js` — Configures Express middleware order (`cors`, `express.json`, `requestLogger`), mounts all modular routes (`/api/auth`, `/api/students`, `/api/complaints`), serves the `frontend/` folder, and attaches error handling last.

**Answer to "What is your contribution?":**
> "I built the core server setup and MongoDB Atlas connectivity — `server.js`, `app.js`, and `db.js`. I configured environment variable loading with `dotenv`, connected Express to MongoDB using Mongoose, set up modular routing, and ensured the middleware and error-handling execution order works properly."

---

## Student 2 — Authentication, Password Hashing & JWT
**Folder:** `backend/src/student2_auth_jwt/`
**Syllabus Modules:** Module 4 (Authentication & User Management), Module 10 (Secure MongoDB APIs)

**Files to open and explain:**
1. `userModel.js` — Defines the Mongoose `User` schema (`name`, `roll`, `email`, `password`, `role`) with `password` hidden by `select: false`.
2. `generateToken.js` — Uses `jsonwebtoken` (`jwt.sign`) to create a signed token containing the user's `_id` and `role`.
3. `authController.js` — Implements:
   - `register`: Checks duplicate email, hashes password with `bcrypt.hash(password, 10)`, forces `role: 'student'`, saves user to MongoDB.
   - `login`: Finds student with `.select('+password')`, verifies password with `bcrypt.compare()`, returns JWT token.
   - `adminLogin`: Verifies admin account stored in MongoDB (no hardcoded password) and checks `role === 'admin'`.
   - `getMe`: Returns the logged-in user's details.
4. `authRoutes.js` — Connects `/api/auth/register`, `/api/auth/login`, `/api/auth/admin/login`, and `/api/auth/me`.

**Answer to "What is your contribution?":**
> "I implemented the custom authentication module without using Supabase or any third-party auth service. I designed the User schema, built registration and login APIs, hashed passwords using `bcryptjs`, generated JWT tokens on login, and protected password fields so hashes are never returned to clients."

---

## Student 3 — Middleware, RBAC, Validation, File Logging & Error Handling
**Folder:** `backend/src/student3_middleware_logs/`
**Syllabus Modules:** Module 3 (Validation), Module 5 (Middleware, RBAC & Error Handling), Module 6 (File Handling with `fs`)

**Files to open and explain:**
1. `authMiddleware.js` —
   - `protect`: Reads `Authorization: Bearer <token>`, verifies JWT with `jwt.verify()`, loads user from MongoDB, returns `401` if invalid/missing.
   - `authorize(...allowedRoles)`: Checks `req.user.role` and blocks unauthorized roles with `403 Forbidden`.
2. `validateMiddleware.js` — Validates required fields, email format, minimum password length, and MongoDB `ObjectId` format before controllers run (`400 Bad Request`).
3. `loggerMiddleware.js` — Custom middleware that logs every incoming request asynchronously to `backend/logs/requests.log` using Node's `fs.appendFile()`.
4. `errorMiddleware.js` — Handles `404` routes and catches runtime/Mongoose errors (`11000` duplicate key, `ValidationError`), logging `500` errors to `backend/logs/error.log` using `fs.appendFile()`.

**Answer to "What is your contribution?":**
> "I built the security, validation, logging, and error-handling middleware layer. I wrote `protect` for JWT authentication, `authorize` for role-based access control, request validators, and custom file-based request and error logging using the Node.js `fs` module."

---

## Student 4 — Student Profile & Admin Student Management (CRUD & Queries)
**Folder:** `backend/src/student4_student_crud/`
**Syllabus Modules:** Module 1 (Modular Routing), Module 3 (Validation), Module 5 (RBAC), Module 9 (CRUD, Search, Sort), Module 10 (Integration)

**Files to open and explain:**
1. `studentController.js` — Full CRUD for student records: student self-view/update (`/me`), admin list/search/sort (`?search=...&sort=...` using case-insensitive `$regex`), single student lookup, update, and delete (cascading delete of their complaints).
2. `studentRoutes.js` — Protected `/api/students` routes with `protect`, `authorize('student' | 'admin')`, and `validateObjectId`.

**Answer to "What is your contribution?":**
> "I built the Student Management module (`studentController.js` and `studentRoutes.js`). I implemented student self-service profile APIs (`/api/students/me`) and admin CRUD endpoints with role-based access control, ObjectId validation, case-insensitive search across name/roll/email using `$regex`, sorting, and cascading complaint cleanup on student deletion."

---

## Student 5 — Complaint Schema, CRUD Queries & CSV Stream Export
**Folder:** `backend/src/student5_complaint_crud_streams/`
**Syllabus Modules:** Module 7 (Streams), Module 8 (Schema Reference), Module 9 (CRUD, Filter, Search, Sort), Module 10 (Integration)

**Files to open and explain:**
1. `complaintModel.js` — Defines the `Complaint` schema linked to `User` using `mongoose.Schema.Types.ObjectId` and `ref: 'User'`.
2. `complaintController.js` — Full CRUD for complaints:
   - Create, Read (own or all with `.populate('student', 'name roll email')`), Update (ownership & `Pending` status checks), Status updates (`PATCH`), and Delete.
   - **Module 9 Queries:** Filtering (`?department=WiFi&status=Pending`), case-insensitive search (`$regex` with `$options: 'i'`), sorting (`?sort=newest|oldest`).
   - **Module 7 Stream:** `exportComplaintsCSV` (`GET /api/complaints/export`) creates a `Readable` stream and pipes CSV data directly to `res`.
3. `complaintRoutes.js` — Protected `/api/complaints` routes ordered so static paths (`/my`, `/export`) precede dynamic `/:id` routes.

**Answer to "What is your contribution?":**
> "I developed the Complaint Management module (`complaintModel.js`, `complaintController.js`, `complaintRoutes.js`). I designed the Complaint schema referencing `User` with `ObjectId`, implemented ownership-protected CRUD operations, added query-based filtering, case-insensitive `$regex` searching, and sorting, and built a Node.js `Readable` stream-based CSV export endpoint for admins."
