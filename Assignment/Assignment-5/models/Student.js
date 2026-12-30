const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  age: {
    type: Number, required: true, min: 18, max: 120,
    validate: { validator: Number.isInteger, message: "Age must be an integer" }
  },
  course: { type: String, required: true, trim: true, maxlength: 100 },
  enrollmentDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Student", studentSchema);
