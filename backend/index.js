const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("AI Resume Analyzer Backend Running");
});

app.post("/upload", (req, res) => {
  res.json({
    atsScore: 75,
    foundSkills: ["Java", "Python"],
    missingSkills: ["React", "Node.js"],
    aiAnalysis: "Good Resume. Add React and Node.js projects."
  });
});

app.listen(5000, () => {
  console.log("Server Started on Port 5000");
});