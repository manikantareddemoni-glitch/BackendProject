// Owner: Student 4 | Syllabus Modules: 9, 10
// What this file does: Implements full CRUD for student details with search and sort queries
const User = require('../student2_auth_jwt/userModel');
const Complaint = require('../student5_complaint_crud_streams/complaintModel');

// GET /api/students/me — Logged-in student views own details
function getMyProfile(req, res) {
  res.status(200).json({
    success: true,
    student: req.user,
  });
}

// PUT /api/students/me — Logged-in student updates own name/roll
async function updateMyProfile(req, res, next) {
  try {
    const { name, roll } = req.body;

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { ...(name && { name }), ...(roll && { roll }) },
      { returnDocument: 'after', runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      student: updated,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/students — Admin: list all students with optional search & sort (Module 9)
async function getAllStudents(req, res, next) {
  try {
    const { search, sort } = req.query;
    const filter = { role: 'student' };

    // Case-insensitive search on name, roll, or email (safely escaped)
    if (search) {
      const safeSearch = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { roll: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const students = await User.find(filter).sort(sortOption);

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/students/:id — Admin: get single student by ID
async function getStudentById(req, res, next) {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/students/:id — Admin: update student details
async function updateStudentById(req, res, next) {
  try {
    const { name, roll, email } = req.body;

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
      { ...(name && { name }), ...(roll && { roll }), ...(email && { email }) },
      { returnDocument: 'after', runValidators: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      student,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/students/:id — Admin: delete student and their complaints
async function deleteStudentById(req, res, next) {
  try {
    const student = await User.findOneAndDelete({
      _id: req.params.id,
      role: 'student',
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    await Complaint.deleteMany({ student: student._id });

    res.status(200).json({
      success: true,
      message: 'Student and their complaints deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyProfile,
  updateMyProfile,
  getAllStudents,
  getStudentById,
  updateStudentById,
  deleteStudentById,
};
