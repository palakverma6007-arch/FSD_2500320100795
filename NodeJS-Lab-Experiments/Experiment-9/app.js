const express = require("express");
const mongoose = require("mongoose");
const Student = require("./student");

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));

function validId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid student ID" });
  }
  next();
}

function studentData(req, res, next) {
  const { name, age, course } = req.body || {};
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
      !Number.isInteger(age) || age < 1 || age > 120 ||
      typeof course !== "string" || !course.trim() || course.trim().length > 100) {
    return res.status(400).json({ message: "Provide name, integer age (1–120), and course" });
  }
  req.studentData = { name: name.trim(), age, course: course.trim() };
  next();
}

app.get("/", (req, res) => res.json({ message: "Student REST API", routes: "/students" }));

// POST: add a new student.
app.post("/students", studentData, async (req, res, next) => {
  try {
    const student = await Student.create(req.studentData);
    res.status(201).json(student);
  } catch (error) { next(error); }
});

// GET: retrieve all students.
app.get("/students", async (req, res, next) => {
  try {
    const students = await Student.find().sort({ _id: 1 });
    res.json(students);
  } catch (error) { next(error); }
});

// PUT: replace the editable fields for a student by MongoDB ID.
app.put("/students/:id", validId, studentData, async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id, { $set: req.studentData },
      { returnDocument: "after", runValidators: true }
    );
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) { next(error); }
});

// DELETE: remove a student by MongoDB ID.
app.delete("/students/:id", validId, async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json({ message: "Student deleted", student });
  } catch (error) { next(error); }
});

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((error, req, res, next) => {
  if (error.status === 400 || error.status === 413 || error.name === "ValidationError") {
    return res.status(error.status === 413 ? 413 : 400).json({ message: "Invalid request" });
  }
  console.error(error.name);
  res.status(500).json({ message: "Database or server error" });
});

module.exports = app;
