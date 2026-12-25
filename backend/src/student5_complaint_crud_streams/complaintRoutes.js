// Owner: Student 5 | Syllabus Modules: 1, 3, 5, 7, 9
// What this file does: Defines protected /api/complaints routes for CRUD, queries, and CSV export
const express = require('express');
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  exportComplaintsCSV,
  getComplaintById,
  updateComplaint,
  updateComplaintStatus,
  deleteComplaint,
} = require('./complaintController');
const { protect, authorize } = require('../student3_middleware_logs/authMiddleware');
const { validateObjectId } = require('../student3_middleware_logs/validateMiddleware');

const router = express.Router();

// All complaint routes require authentication
router.use(protect);

// Student routes (keep static routes BEFORE '/:id')
router.post('/', authorize('student'), createComplaint);
router.get('/my', authorize('student'), getMyComplaints);

// Admin routes
router.get('/', authorize('admin'), getAllComplaints);
router.get('/export', authorize('admin'), exportComplaintsCSV);
router.patch('/:id/status', authorize('admin'), validateObjectId, updateComplaintStatus);

// Shared routes (owner or admin)
router.get('/:id', validateObjectId, getComplaintById);
router.put('/:id', validateObjectId, updateComplaint);
router.delete('/:id', validateObjectId, deleteComplaint);

module.exports = router;
