const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  age: { type: Number, required: true, min: 1, max: 120,
    validate: Number.isInteger },
  course: { type: String, required: true, trim: true, maxlength: 100 }
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);
