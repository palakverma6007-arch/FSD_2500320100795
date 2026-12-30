// Experiment 5: GET, POST, PUT and DELETE routes in Node.js using Express
const express = require("express");
const app = express();

app.use(express.json());

let students = [
  { id: 1, name: "Palak", age: 20 },
  { id: 2, name: "Aman", age: 21 }
];

// GET: Read all students
app.get("/students", (req, res) => {
  res.json(students);
});

// GET: Read one student
app.get("/students/:id", (req, res) => {
  const student = students.find((s) => s.id === Number(req.params.id));
  if (!student) return res.status(404).json({ message: "Student not found" });
  res.json(student);
});

// POST: Add a student
app.post("/students", (req, res) => {
  const { name, age } = req.body;
  if (!name || age === undefined) {
    return res.status(400).json({ message: "Please provide name and age" });
  }
  const newStudent = { id: Date.now(), name, age: Number(age) };
  students.push(newStudent);
  res.status(201).json(newStudent);
});

// PUT: Update a student
app.put("/students/:id", (req, res) => {
  const student = students.find((s) => s.id === Number(req.params.id));
  if (!student) return res.status(404).json({ message: "Student not found" });
  student.name = req.body.name ?? student.name;
  student.age = req.body.age ?? student.age;
  res.json(student);
});

// DELETE: Remove a student
app.delete("/students/:id", (req, res) => {
  const index = students.findIndex((s) => s.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Student not found" });
  const deleted = students.splice(index, 1)[0];
  res.json({ message: "Student deleted", student: deleted });
});

app.listen(5000, () => {
  console.log("REST API running at http://localhost:5000");
});