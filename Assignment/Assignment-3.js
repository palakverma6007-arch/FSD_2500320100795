// Assignment 3: Built-in Node.js HTTP server and custom response headers.
const http = require("node:http");
function createServer() {
  return http.createServer((req, res) => {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (req.method === "GET" && pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" });
      return res.end("Welcome to the Node.js HTTP server!");
    }
    if (req.method === "GET" && pathname === "/about") {
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=60",
        "X-Assignment": "3", "X-Content-Type-Options": "nosniff"
      });
      return res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>About</title></head><body><h1>About this HTTP server</h1><p>Built with Node.js http.createServer().</p></body></html>');
    }
    if (req.method === "GET" && pathname === "/info") {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(JSON.stringify({ server: { runtime: process.version, uptimeSeconds: Math.floor(process.uptime()) },
        request: { method: req.method, path: pathname, httpVersion: req.httpVersion },
        timestamp: new Date().toISOString() }));
    }
    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify({ error: "404 Not Found" }));
  });
}
if (require.main === module) {
  const port = Number(process.env.PORT || 3103);
  createServer().listen(port, "127.0.0.1", () => console.log("HTTP server: http://localhost:" + port));
}
module.exports = { createServer };
