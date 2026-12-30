// Experiment 8: Run this script in mongosh after Experiment 7
use("studentDB");

// Clear previous sample data so exactly five records are inserted
db.students.deleteMany({});

db.students.insertMany([
  { name: "Palak", age: 20, course: "CSE" },
  { name: "Aman", age: 21, course: "IT" },
  { name: "Riya", age: 19, course: "CSE" },
  { name: "Rahul", age: 22, course: "ECE" },
  { name: "Neha", age: 20, course: "CSE" }
]);

print("All students:");
printjson(db.students.find().toArray());

print("Students older than 20:");
printjson(db.students.find({ age: { $gt: 20 } }).toArray());

// Update Palak's age to 21
db.students.updateOne(
  { name: "Palak" },
  { $set: { age: 21 } }
);

print("After updating Palak:");
printjson(db.students.findOne({ name: "Palak" }));

// Delete one student (Rahul)
db.students.deleteOne({ name: "Rahul" });

print("After deleting Rahul:");
printjson(db.students.find().toArray());