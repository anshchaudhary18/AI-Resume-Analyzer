import jsPDF from "jspdf";
import React, { useState } from "react";
import axios from "axios";
import Auth from "./Auth";

function App() {
  // =========================
  // USER / AUTH STATE
  // =========================

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("loggedInUser")) || null
  );

  // =========================
  // RESUME STATES
  // =========================

  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // =========================
  // JOB MATCHER STATES
  // =========================

  const [jobDescription, setJobDescription] = useState("");
  const [jobResult, setJobResult] = useState(null);
  const [jobLoading, setJobLoading] = useState(false);

  // =========================
  // LOGIN
  // =========================

  const handleLogin = (userData) => {
    localStorage.setItem(
      "loggedInUser",
      JSON.stringify(userData)
    );

    setUser(userData);
  };

  // =========================
  // LOGOUT
  // =========================

  const handleLogout = () => {
    localStorage.removeItem("loggedInUser");

    setUser(null);

    // Clear previous data
    setFile(null);
    setResult(null);
    setJobDescription("");
    setJobResult(null);
  };

  // =========================
  // RESUME ANALYSIS
  // =========================

  const analyzeResume = async () => {
    if (!file) {
      alert("Please select a PDF resume first.");
      return;
    }

    const formData = new FormData();

    formData.append("resume", file);

    try {
      setLoading(true);

      setResult(null);
      setJobResult(null);

      const response = await axios.post(
        "http://localhost:5000/upload",
        formData
      );

      setResult(response.data);
    } catch (error) {
      console.error(error);

      alert(
        "Something went wrong while analyzing the resume."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // JOB MATCHING
  // =========================

  const matchJob = async () => {
    if (!result?.resumeText) {
      alert("Please analyze your resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      alert("Please paste a job description first.");
      return;
    }

    try {
      setJobLoading(true);

      setJobResult(null);

      const response = await axios.post(
        "http://localhost:5000/match-job",
        {
          resumeText: result.resumeText,
          jobDescription: jobDescription,
        }
      );

      setJobResult(response.data);
    } catch (error) {
      console.error(error);

      alert(
        "Something went wrong while matching the job."
      );
    } finally {
      setJobLoading(false);
    }
  };

  // =========================
  // DOWNLOAD PDF REPORT
  // =========================

  const downloadReport = () => {
    if (!result) {
      alert("Please analyze your resume first.");
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(22);

    doc.text(
      "AI Resume Analyzer Report",
      20,
      25
    );

    // User information

    doc.setFontSize(12);

    if (user?.name) {
      doc.text(
        `Candidate: ${user.name}`,
        20,
        38
      );
    }

    if (user?.email) {
      doc.text(
        `Email: ${user.email}`,
        20,
        46
      );
    }

    // ATS Score

    doc.setFontSize(16);

    doc.text(
      `ATS Score: ${result.atsScore}%`,
      20,
      62
    );

    // Skills Found

    doc.setFontSize(15);

    doc.text(
      "Skills Found",
      20,
      82
    );

    doc.setFontSize(11);

    const foundSkills =
      result.foundSkills?.join(", ") ||
      "None";

    const foundText =
      doc.splitTextToSize(
        foundSkills,
        170
      );

    doc.text(
      foundText,
      20,
      91
    );

    // Missing Skills

    doc.setFontSize(15);

    doc.text(
      "Missing Skills",
      20,
      115
    );

    doc.setFontSize(11);

    const missingSkills =
      result.missingSkills?.join(", ") ||
      "None";

    const missingText =
      doc.splitTextToSize(
        missingSkills,
        170
      );

    doc.text(
      missingText,
      20,
      124
    );

    // AI Analysis

    doc.setFontSize(15);

    doc.text(
      "AI Resume Analysis",
      20,
      148
    );

    doc.setFontSize(10);

    const analysisText =
      doc.splitTextToSize(
        result.aiAnalysis ||
          "No AI analysis available.",
        170
      );

    doc.text(
      analysisText,
      20,
      158
    );

    // Job Match

    if (jobResult) {
      const analysisHeight =
        analysisText.length * 5;

      let jobY =
        168 + analysisHeight;

      if (jobY > 240) {
        doc.addPage();
        jobY = 25;
      }

      doc.setFontSize(15);

      doc.text(
        "Job Match Result",
        20,
        jobY
      );

      doc.setFontSize(13);

      doc.text(
        `Match Score: ${jobResult.matchScore}%`,
        20,
        jobY + 12
      );

      doc.setFontSize(10);

      const jobAnalysis =
        doc.splitTextToSize(
          jobResult.analysis ||
            "No job analysis available.",
          170
        );

      doc.text(
        jobAnalysis,
        20,
        jobY + 22
      );
    }

    doc.save(
      "AI-Resume-Analysis-Report.pdf"
    );
  };

  // =========================
  // LOGIN SCREEN
  // =========================

  if (!user) {
    return (
      <Auth onLogin={handleLogin} />
    );
  }

  // =========================
  // MAIN DASHBOARD
  // =========================

  return (
    <div style={styles.page}>

      {/* HEADER */}

      <header style={styles.header}>

        <div>
          <h1 style={styles.logo}>
            AI Resume Analyzer
          </h1>

          <p style={styles.subtitle}>
            AI-powered resume analysis and job matching
          </p>
        </div>

        <div style={styles.headerRight}>

          <div style={styles.welcome}>
            👋 Welcome,{" "}
            <strong>
              {user?.name || "User"}
            </strong>
          </div>

          <button
            onClick={handleLogout}
            style={styles.logoutButton}
          >
            🚪 Logout
          </button>

        </div>

      </header>

      <main style={styles.container}>

        {/* DASHBOARD INTRO */}

        <div style={styles.welcomeCard}>

          <div>
            <h2 style={styles.welcomeTitle}>
              Welcome to your Resume Dashboard 👋
            </h2>

            <p style={styles.grayText}>
              Upload your resume to get ATS scoring,
              AI feedback and job compatibility analysis.
            </p>
          </div>

          <div style={styles.dashboardIcon}>
            📊
          </div>

        </div>

        {/* UPLOAD CARD */}

        <div style={styles.uploadCard}>

          <h2>
            📄 Upload Your Resume
          </h2>

          <p style={styles.grayText}>
            Upload your resume in PDF format and
            get an instant AI analysis.
          </p>

          <label style={styles.fileBox}>

            <span style={styles.fileIcon}>
              📁
            </span>

            <strong>
              {file
                ? file.name
                : "Choose your PDF resume"}
            </strong>

            <span style={styles.grayText}>
              Click here to select a PDF file
            </span>

            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {

                const selectedFile =
                  e.target.files[0];

                setFile(selectedFile);

                setResult(null);

                setJobResult(null);

              }}
              style={{
                display: "none",
              }}
            />

          </label>

          <button
            onClick={analyzeResume}
            disabled={loading}
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
            }}
          >

            {loading
              ? "⏳ Analyzing Resume..."
              : "🚀 Analyze Resume"}

          </button>

        </div>

        {/* RESULTS */}

        {result && (

          <div style={styles.results}>

            <h2 style={styles.sectionTitle}>
              📊 Resume Analysis
            </h2>

            {/* ATS SCORE */}

            <div style={styles.scoreCard}>

              <div>

                <p style={styles.cardLabel}>
                  ATS SCORE
                </p>

                <h2 style={styles.score}>
                  {result.atsScore}%
                </h2>

                <p style={styles.grayText}>
                  Overall resume compatibility
                </p>

              </div>

              <div style={styles.circle}>
                {result.atsScore}%
              </div>

            </div>

            {/* SKILLS */}

            <div style={styles.grid}>

              {/* FOUND */}

              <div style={styles.card}>

                <h3>
                  ✅ Skills Found
                </h3>

                {result.foundSkills?.length > 0 ? (

                  result.foundSkills.map(
                    (skill, index) => (

                      <span
                        key={index}
                        style={styles.skillGreen}
                      >
                        {skill}
                      </span>

                    )
                  )

                ) : (

                  <p style={styles.grayText}>
                    No matching skills found.
                  </p>

                )}

              </div>

              {/* MISSING */}

              <div style={styles.card}>

                <h3>
                  ⚠️ Missing Skills
                </h3>

                {result.missingSkills?.length > 0 ? (

                  result.missingSkills.map(
                    (skill, index) => (

                      <span
                        key={index}
                        style={styles.skillRed}
                      >
                        {skill}
                      </span>

                    )
                  )

                ) : (

                  <p style={styles.grayText}>
                    No missing skills.
                  </p>

                )}

              </div>

            </div>

            {/* AI ANALYSIS */}

            <div style={styles.analysisCard}>

              <h3>
                🤖 AI Resume Analysis
              </h3>

              <p style={styles.analysisText}>
                {result.aiAnalysis}
              </p>

            </div>

            {/* DOWNLOAD REPORT */}

            <div style={styles.downloadContainer}>

              <button
                onClick={downloadReport}
                style={styles.downloadButton}
              >
                📥 Download PDF Report
              </button>

            </div>

            {/* JOB DESCRIPTION MATCHER */}

            <div style={styles.jobCard}>

              <h2>
                🎯 Job Description Matcher
              </h2>

              <p style={styles.grayText}>
                Paste a job description below to
                see how well your resume matches
                the job.
              </p>

              <textarea
                value={jobDescription}
                onChange={(e) =>
                  setJobDescription(
                    e.target.value
                  )
                }
                placeholder="Paste the job description here..."
                style={styles.textarea}
              />

              <button
                onClick={matchJob}
                disabled={jobLoading}
                style={{
                  ...styles.matchButton,
                  opacity: jobLoading
                    ? 0.7
                    : 1,
                }}
              >

                {jobLoading
                  ? "⏳ Matching..."
                  : "🎯 Match My Resume"}

              </button>

            </div>

            {/* JOB RESULT */}

            {jobResult && (

              <div style={styles.jobResultCard}>

                <h2>
                  📈 Job Match Result
                </h2>

                <div style={styles.matchScore}>
                  {jobResult.matchScore}%
                </div>

                <p style={styles.centerText}>
                  Resume & Job Compatibility
                </p>

                <div style={styles.analysisCard}>

                  <h3>
                    🤖 AI Job Matching Analysis
                  </h3>

                  <p style={styles.analysisText}>
                    {jobResult.analysis}
                  </p>

                </div>

              </div>

            )}

          </div>

        )}

      </main>

      <footer style={styles.footer}>

        <strong>
          AI Resume Analyzer
        </strong>

        <br />

        React • Node.js • Gemini AI

      </footer>

    </div>
  );
}

// ========================================
// STYLES
// ========================================

const styles = {

  page: {
    minHeight: "100vh",
    background: "#f4f7fb",
    fontFamily:
      "Arial, sans-serif",
    color: "#172033",
  },

  header: {
    background: "#111827",
    color: "white",
    padding: "25px 8%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
  },

  logo: {
    margin: 0,
    fontSize: "32px",
  },

  subtitle: {
    marginTop: "8px",
    color: "#cbd5e1",
  },

  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
  },

  welcome: {
    color: "#e2e8f0",
    fontSize: "15px",
  },

  logoutButton: {
    background: "#ef4444",
    color: "white",
    border: "none",
    padding: "10px 18px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  container: {
    width: "90%",
    maxWidth: "1000px",
    margin: "35px auto",
  },

  welcomeCard: {
    background: "white",
    padding: "25px 30px",
    borderRadius: "18px",
    boxShadow:
      "0 8px 30px rgba(0,0,0,0.08)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "25px",
  },

  welcomeTitle: {
    marginTop: 0,
    marginBottom: "8px",
  },

  dashboardIcon: {
    fontSize: "55px",
  },

  uploadCard: {
    background: "white",
    padding: "35px",
    borderRadius: "18px",
    boxShadow:
      "0 8px 30px rgba(0,0,0,0.08)",
    textAlign: "center",
  },

  grayText: {
    color: "#64748b",
  },

  fileBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    border: "2px dashed #94a3b8",
    borderRadius: "15px",
    padding: "35px",
    margin: "25px 0",
    cursor: "pointer",
  },

  fileIcon: {
    fontSize: "45px",
  },

  button: {
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "14px 28px",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  results: {
    marginTop: "40px",
  },

  sectionTitle: {
    marginBottom: "20px",
  },

  scoreCard: {
    background: "white",
    padding: "30px",
    borderRadius: "18px",
    boxShadow:
      "0 8px 30px rgba(0,0,0,0.08)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardLabel: {
    color: "#64748b",
    fontWeight: "bold",
    letterSpacing: "1px",
  },

  score: {
    fontSize: "48px",
    margin: "5px 0",
    color: "#2563eb",
  },

  circle: {
    width: "110px",
    height: "110px",
    borderRadius: "50%",
    background: "#dbeafe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#2563eb",
    fontSize: "24px",
    fontWeight: "bold",
  },

  grid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
    marginTop: "20px",
  },

  card: {
    background: "white",
    padding: "25px",
    borderRadius: "18px",
    boxShadow:
      "0 8px 30px rgba(0,0,0,0.08)",
  },

  skillGreen: {
    display: "inline-block",
    background: "#dcfce7",
    color: "#166534",
    padding: "8px 12px",
    borderRadius: "20px",
    margin: "5px",
  },

  skillRed: {
    display: "inline-block",
    background: "#fee2e2",
    color: "#991b1b",
    padding: "8px 12px",
    borderRadius: "20px",
    margin: "5px",
  },

  analysisCard: {
    background: "white",
    padding: "25px",
    borderRadius: "18px",
    boxShadow:
      "0 8px 30px rgba(0,0,0,0.08)",
    marginTop: "20px",
  },

  analysisText: {
    lineHeight: "1.7",
    color: "#475569",
    whiteSpace: "pre-wrap",
  },

  downloadContainer: {
    display: "flex",
    justifyContent: "center",
    marginTop: "20px",
  },

  downloadButton: {
    background: "#111827",
    color: "white",
    border: "none",
    padding: "14px 25px",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  jobCard: {
    background: "white",
    padding: "30px",
    borderRadius: "18px",
    boxShadow:
      "0 8px 30px rgba(0,0,0,0.08)",
    marginTop: "25px",
  },

  textarea: {
    width: "100%",
    minHeight: "220px",
    marginTop: "20px",
    padding: "15px",
    borderRadius: "12px",
    border: "1px solid #cbd5e1",
    fontSize: "15px",
    resize: "vertical",
    boxSizing: "border-box",
    fontFamily:
      "Arial, sans-serif",
  },

  matchButton: {
    marginTop: "15px",
    background: "#7c3aed",
    color: "white",
    border: "none",
    padding: "14px 25px",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  jobResultCard: {
    marginTop: "25px",
    background: "white",
    padding: "30px",
    borderRadius: "18px",
    boxShadow:
      "0 8px 30px rgba(0,0,0,0.08)",
  },

  matchScore: {
    fontSize: "55px",
    fontWeight: "bold",
    color: "#7c3aed",
    textAlign: "center",
    marginTop: "20px",
  },

  centerText: {
    textAlign: "center",
    color: "#64748b",
  },

  footer: {
    textAlign: "center",
    padding: "30px",
    color: "#64748b",
  },

};

export default App;