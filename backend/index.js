
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-3.5-flash"
});

app.get("/", (req, res) => {
  res.send("AI Resume Analyzer Backend Running");
});

app.post("/upload", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a PDF resume"
      });
    }

    const dataBuffer = fs.readFileSync(req.file.path);

    const parser = new PDFParse({
      data: dataBuffer
    });

    const pdfData = await parser.getText();
    const resumeText = pdfData.text;

    await parser.destroy();

    const skills = [
      "Java",
      "Python",
      "React",
      "Node.js",
      "SQL",
      "JavaScript",
      "HTML",
      "CSS",
      "MongoDB",
      "Git",
      "GitHub",
      "Express.js",
      "TypeScript",
      "AWS"
    ];

    const foundSkills = skills.filter((skill) =>
      resumeText.toLowerCase().includes(skill.toLowerCase())
    );

    const missingSkills = skills.filter(
      (skill) => !foundSkills.includes(skill)
    );

    const atsScore = Math.round(
      (foundSkills.length / skills.length) * 100
    );

    const prompt = `
You are an expert ATS resume analyzer.

Analyze this resume:

${resumeText}

Give professional feedback covering:

1. Resume strengths
2. Resume weaknesses
3. Missing or recommended skills
4. ATS improvement suggestions
5. Overall resume feedback

Use clear headings and bullet points.
`;

    const aiResult = await model.generateContent(prompt);

    const aiAnalysis = aiResult.response.text();

    res.json({
      atsScore,
      foundSkills,
      missingSkills,
      resumeText: resumeText.substring(0, 1000),
      aiAnalysis
    });

    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

  } catch (error) {
    console.error("ERROR:", error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      message: "Error analyzing resume",
      error: error.message
    });
  }
});


/* JOB DESCRIPTION MATCHER */

app.post("/match-job", async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText || !jobDescription) {
      return res.status(400).json({
        message: "Resume and job description are required"
      });
    }

    const prompt = `
You are an expert ATS job matching system.

Compare the resume with the job description below.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return your answer in this exact structure:

MATCH SCORE: <number between 0 and 100>

MATCHING SKILLS:
- skill 1
- skill 2

MISSING SKILLS:
- skill 1
- skill 2

RECOMMENDATIONS:
- recommendation 1
- recommendation 2
- recommendation 3

FINAL VERDICT:
Give a short professional conclusion about how suitable the resume is for this job.
`;

    const result = await model.generateContent(prompt);

    const analysis = result.response.text();

    const scoreMatch = analysis.match(/MATCH SCORE:\s*(\d+)/i);

    const matchScore = scoreMatch
      ? Number(scoreMatch[1])
      : 0;

    res.json({
      matchScore,
      analysis
    });

  } catch (error) {
    console.error("JOB MATCH ERROR:", error);

    res.status(500).json({
      message: "Error matching resume with job description",
      error: error.message
    });
  }
});


app.listen(5000, () => {
  console.log("Server Started on Port 5000");
});