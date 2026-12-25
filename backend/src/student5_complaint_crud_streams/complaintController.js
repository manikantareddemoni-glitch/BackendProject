// Owner: Student 5 | Syllabus Modules: 7, 9, 10
// What this file does: Implements complaint CRUD, filter/search/sort queries, and CSV stream export
const { Readable } = require('stream');
const Complaint = require('./complaintModel');

// POST /api/complaints — Student creates a new complaint
async function createComplaint(req, res, next) {
  try {
    const { title, department, description } = req.body;

    if (!title || !department || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title, department, and description are required.',
      });
    }

    const complaint = await Complaint.create({
      student: req.user._id, // Always taken from authenticated user
      title,
      department,
      description,
      status: 'Pending',
    });

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint,
    });
  } catch (error) {
    next(error);
  }
}

// Helper to safely escape special regex characters in search queries
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/complaints/my — Student reads own complaints (supports filter, search, sort)
async function getMyComplaints(req, res, next) {
  try {
    const { department, status, search, sort } = req.query;
    const filter = { student: req.user._id };

    if (department) filter.department = department;
    if (status) filter.status = status;
    if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };

    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const complaints = await Complaint.find(filter).sort(sortOption);

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/complaints — Admin reads all complaints (supports filter, search, sort)
async function getAllComplaints(req, res, next) {
  try {
    const { department, status, search, sort } = req.query;
    const filter = {};

    if (department) filter.department = department;
    if (status) filter.status = status;
    if (search) {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const sortOption = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const complaints = await Complaint.find(filter)
      .populate('student', 'name roll email')
      .sort(sortOption);

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/complaints/export — Admin exports complaints as CSV using a Readable Stream (Module 7)
async function exportComplaintsCSV(req, res, next) {
  try {
    const complaints = await Complaint.find()
      .populate('student', 'name roll email')
      .sort({ createdAt: -1 });

    const lines = ['Title,Department,Status,Student Name,Roll No,Date'];
    complaints.forEach((c) => {
      const studentName = (c.student ? c.student.name : 'Deleted Student').replace(/"/g, '""');
      const studentRoll = (c.student ? c.student.roll || '-' : '-').replace(/"/g, '""');
      const date = c.createdAt ? c.createdAt.toISOString().split('T')[0] : '-';
      lines.push(
        `"${c.title.replace(/"/g, '""')}","${c.department}","${c.status}","${studentName}","${studentRoll}","${date}"`
      );
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="complaints.csv"');

    // Create a readable stream from CSV lines and pipe directly to HTTP response
    const csvStream = Readable.from([lines.join('\n')]);
    csvStream.on('error', (err) => next(err));
    csvStream.pipe(res);
  } catch (error) {
    next(error);
  }
}

// GET /api/complaints/:id — Get single complaint (owner or admin)
async function getComplaintById(req, res, next) {
  try {
    const complaint = await Complaint.findById(req.params.id).populate(
      'student',
      'name roll email'
    );

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    const isOwner = complaint.student
      ? complaint.student._id.toString() === req.user._id.toString()
      : false;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only view your own complaints.',
      });
    }

    res.status(200).json({
      success: true,
      complaint,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/complaints/:id — Update complaint (owner edits Pending, admin updates status)
async function updateComplaint(req, res, next) {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    const isOwner = complaint.student.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You cannot update this complaint.',
      });
    }

    const { title, department, description, status } = req.body;

    if (isAdmin && status) {
      complaint.status = status;
    } else if (isOwner) {
      if (complaint.status !== 'Pending') {
        return res.status(400).json({
          success: false,
          message: 'Only Pending complaints can be edited by students.',
        });
      }
      if (title) complaint.title = title;
      if (department) complaint.department = department;
      if (description) complaint.description = description;
    }

    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully.',
      complaint,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH /api/complaints/:id/status — Admin updates complaint status
async function updateComplaintStatus(req, res, next) {
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'In Progress', 'Resolved'];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Pending, In Progress, or Resolved.',
      });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: 'after', runValidators: true }
    ).populate('student', 'name roll email');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Status updated successfully.',
      complaint,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/complaints/:id — Delete complaint (owner or admin)
async function deleteComplaint(req, res, next) {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    const isOwner = complaint.student.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only delete your own complaints.',
      });
    }

    await complaint.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  exportComplaintsCSV,
  getComplaintById,
  updateComplaint,
  updateComplaintStatus,
  deleteComplaint,
};
