const mongoose = require("mongoose");
const Student = require("../models/Student");
const fields = ["name", "email", "age", "course", "enrollmentDate"];
const required = ["name", "email", "age", "course"];
function badRequest(message) { const err = new Error(message); err.status = 400; return err; }
function validateId(id) { if (!mongoose.isObjectIdOrHexString(id)) throw badRequest("Invalid student ID"); }
function validateStudent(body, partial = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("Provide a JSON object");
  const keys = Object.keys(body);
  if (keys.some(key => !fields.includes(key))) throw badRequest("Only name, email, age, course and enrollmentDate are allowed");
  if (partial && keys.length === 0) throw badRequest("Provide at least one field to update");
  if (!partial && required.some(key => !Object.hasOwn(body, key))) throw badRequest("Name, email, age and course are required");
  const data = {};
  for (const key of keys) {
    const value = body[key];
    if (key === "name" || key === "course") {
      if (typeof value !== "string" || !value.trim() || value.trim().length > 100) throw badRequest(key + " must be a non-empty string of at most 100 characters");
      data[key] = value.trim();
    } else if (key === "email") {
      if (typeof value !== "string" || value.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) throw badRequest("Provide a valid email address");
      data.email = value.trim().toLowerCase();
    } else if (key === "age") {
      if (!Number.isInteger(value) || value < 18 || value > 120) throw badRequest("Age must be an integer from 18 to 120");
      data.age = value;
    } else {
      if (typeof value !== "string" || !value.trim() || Number.isNaN(Date.parse(value))) throw badRequest("Provide a valid enrollmentDate");
      data.enrollmentDate = new Date(value);
    }
  }
  return data;
}
async function addStudent(req, res) { const student = await Student.create(validateStudent(req.body)); res.status(201).json(student); }
async function getStudents(req, res) {
  const filter = {};
  if (req.query.minAge !== undefined) {
    const value = req.query.minAge;
    if (typeof value !== "string" || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) > 120) throw badRequest("minAge must be an integer from 0 to 120");
    filter.age = { $gte: Number(value) };
  }
  res.json(await Student.find(filter).sort({ _id: 1 }));
}
async function getStudentById(req, res) { validateId(req.params.id); const student = await Student.findById(req.params.id); if (!student) return res.status(404).json({ message: "Student not found" }); res.json(student); }
async function updateStudent(req, res) {
  validateId(req.params.id);
  const changes = validateStudent(req.body, true);
  const student = await Student.findByIdAndUpdate(req.params.id, { $set: changes }, { returnDocument: "after", runValidators: true });
  if (!student) return res.status(404).json({ message: "Student not found" }); res.json(student);
}
async function deleteStudent(req, res) { validateId(req.params.id); const student = await Student.findByIdAndDelete(req.params.id); if (!student) return res.status(404).json({ message: "Student not found" }); res.json({ message: "Student deleted", student }); }
module.exports = { addStudent, getStudents, getStudentById, updateStudent, deleteStudent };
