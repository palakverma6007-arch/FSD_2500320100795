const mongoose = require("mongoose");
const app = require("./app");

async function start() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/studentDB";
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const port = Number(process.env.PORT || 7000);
  const server = app.listen(port, "127.0.0.1", () => {
    console.log("MongoDB connected; Student API: http://localhost:" + port);
  });
  server.on("error", async (error) => {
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

start().catch((error) => {
  console.error("Could not start Student API:", error.name);
  process.exitCode = 1;
});
