// Experiment 3: Basic HTTP server with response headers and status code
const http = require("http");

const server = http.createServer((req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/plain",
    "X-Experiment": "Node.js HTTP Server"
  });

  res.end("Hello World");
});

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});