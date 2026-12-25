// Owner: Student 1 | Syllabus Modules: 1, 3, 5
// What this file does: Configures Express middleware order, mounts modular routes, and serves frontend/
const path = require('path');
const express = require('express');
const cors = require('cors');

const authRoutes = require('../student2_auth_jwt/authRoutes');
const studentRoutes = require('../student4_student_crud/studentRoutes');
const complaintRoutes = require('../student5_complaint_crud_streams/complaintRoutes');
const requestLogger = require('../student3_middleware_logs/loggerMiddleware');
const { notFound, errorHandler } = require('../student3_middleware_logs/errorMiddleware');

const app = express();

// 1. Built-in & CORS middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Custom request logger middleware (writes to backend/logs/requests.log using fs)
app.use(requestLogger);

// 3. Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
  });
});

// 4. Modular API routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/complaints', complaintRoutes);

// 5. Serve static React production build from frontend/dist
const frontendDist = path.join(__dirname, '..', '..', '..', 'frontend', 'dist');
app.use(express.static(frontendDist));

// 6. Error handling middleware for API routes (must come before SPA fallback)
app.use('/api/*', notFound);

// 7. React Router fallback: serve index.html for client-side routes (/login, /student, /admin, etc.)
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

app.use(errorHandler);

module.exports = app;
