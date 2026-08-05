import React, { useState } from "react";
import axios from "axios";

function App() {
  const [result, setResult] = useState(null);

  const analyzeResume = async () => {
    const res = await axios.post("http://localhost:5000/upload");
    setResult(res.data);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>AI Resume Analyzer</h1>

      <button onClick={analyzeResume}>
        Analyze Resume
      </button>

      {result && (
        <div>
          <h2>ATS Score: {result.atsScore}%</h2>

          <h3>Skills Found</h3>
          <ul>
            {result.foundSkills.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>

          <h3>Missing Skills</h3>
          <ul>
            {result.missingSkills.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>

          <h3>AI Analysis</h3>
          <p>{result.aiAnalysis}</p>
        </div>
      )}
    </div>
  );
}

export default App;