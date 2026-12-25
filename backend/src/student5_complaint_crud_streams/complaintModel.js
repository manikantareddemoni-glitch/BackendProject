// Owner: Student 5 | Syllabus Module: 8
// What this file does: Defines the Complaint schema/model referencing User via ObjectId
const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Links each complaint to a student in the User collection
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: ['Hostel', 'Library', 'WiFi', 'Classroom', 'Transport'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved'],
      default: 'Pending',
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
  }
);

const Complaint = mongoose.model('Complaint', complaintSchema);

module.exports = Complaint;
