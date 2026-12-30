// Experiment 2: CRUD operations on files using the fs module
const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "students.txt");

// CREATE
fs.writeFileSync(filePath, "Name: Palak\nCourse: B.Tech CSE\n");
console.log("File created and data written.");

// READ
console.log("\nFile content:\n" + fs.readFileSync(filePath, "utf8"));

// UPDATE (append data)
fs.appendFileSync(filePath, "Subject: Node.js\n");
console.log("File updated.");

// READ after update
console.log("\nUpdated content:\n" + fs.readFileSync(filePath, "utf8"));

// DELETE
fs.unlinkSync(filePath);
console.log("File deleted.");