const express = require("express");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));
app.get("/", (req, res) => res.json({ message: "Student Records REST API", endpoint: "/students" }));
app.use("/students", studentRoutes);
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(400).json({ message: "Email already exists" });
  if (err.status === 400) return res.status(400).json({ message: err.type === "entity.parse.failed" ? "Invalid JSON body" : err.message });
  if (err.status === 413) return res.status(413).json({ message: "Request body too large" });
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ message: "Invalid student data" });
  }
  console.error(err.name);
  return res.status(500).json({ message: "Internal server error" });
});

async function start() {
  await connectDB();
  const port = Number(process.env.PORT || 8005);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  const server = app.listen(port, "127.0.0.1", () => {
    console.log("MongoDB connected. Student API: http://localhost:" + port);
  });

  server.on("error", async error => {
    console.error(error.code || error.name);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, () => server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    }));
  }
}

if (require.main === module) {
  start().catch(async error => {
    console.error("Unable to start Student API:", error.name);
    await mongoose.disconnect();
    process.exitCode = 1;
  });
}

module.exports = app;
