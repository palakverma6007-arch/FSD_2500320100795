// Experiment 7: Run this script in mongosh
// Switch to/create the database named studentDB
use("studentDB");

// Create the students collection (if it does not already exist)
if (!db.getCollectionNames().includes("students")) {
  db.createCollection("students");
}

print("Database: " + db.getName());
print("Collections: " + db.getCollectionNames().join(", "));