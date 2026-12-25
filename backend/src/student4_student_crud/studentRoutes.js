// Owner: Student 4 | Syllabus Modules: 1, 3, 5, 9
// What this file does: Defines protected /api/students routes for student CRUD operations
const express = require('express');
const {
  getMyProfile,
  updateMyProfile,
  getAllStudents,
  getStudentById,
  updateStudentById,
  deleteStudentById,
} = require('./studentController');
const { protect, authorize } = require('../student3_middleware_logs/authMiddleware');
const { validateObjectId } = require('../student3_middleware_logs/validateMiddleware');

const router = express.Router();

// All student routes require authentication
router.use(protect);

// Student self-service routes
router.get('/me', authorize('student'), getMyProfile);
router.put('/me', authorize('student'), updateMyProfile);

// Admin routes for managing student records
router.get('/', authorize('admin'), getAllStudents);
router.get('/:id', authorize('admin'), validateObjectId, getStudentById);
router.put('/:id', authorize('admin'), validateObjectId, updateStudentById);
router.delete('/:id', authorize('admin'), validateObjectId, deleteStudentById);

module.exports = router;
