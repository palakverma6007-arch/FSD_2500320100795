const mongoose = require("mongoose");
const Student = require("../models/Student");

async function connectDB(uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/studentRecordsDB") {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  // Wait for the unique email index before accepting student records.
  await Student.init();
  return mongoose.connection;
}

module.exports = connectDB;
