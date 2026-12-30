// Experiment 6: Express server serving separate HTML files using fs
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const pages = {
  "/": "home.html",
  "/about": "about.html",
  "/contact": "contact.html"
};

app.get(Object.keys(pages), (req, res) => {
  const filePath = path.join(__dirname, "public", pages[req.path]);
  fs.readFile(filePath, "utf8", (err, html) => {
    if (err) return res.status(500).send("Unable to load page");
    res.type("html").send(html);
  });
});

app.listen(6000, () => {
  console.log("Website running at http://localhost:6000");
});