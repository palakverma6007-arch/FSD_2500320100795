const express = require("express");
const {
  addStudent, getStudents, getStudentById, updateStudent, deleteStudent
} = require("../controllers/studentController");

const router = express.Router();
// Express 4 does not automatically forward rejected promises to error handlers.
const run = handler => (req, res, next) => Promise.resolve(handler(req, res)).catch(next);

router.post("/", run(addStudent));
router.get("/", run(getStudents));
router.get("/:id", run(getStudentById));
router.put("/:id", run(updateStudent));
router.delete("/:id", run(deleteStudent));

module.exports = router;
