import React, { useState } from "react";

function Auth({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email || !password || (isSignup && !name)) {
      alert("Please fill all fields.");
      return;
    }

    if (isSignup) {
      localStorage.setItem(
        "resumeUser",
        JSON.stringify({
          name,
          email,
          password,
        })
      );

      alert("Account created successfully! 🎉");
      onLogin({ name, email });
    } else {
      const savedUser = JSON.parse(
        localStorage.getItem("resumeUser")
      );

      if (
        savedUser &&
        savedUser.email === email &&
        savedUser.password === password
      ) {
        onLogin({
          name: savedUser.name,
          email: savedUser.email,
        });
      } else {
        alert("Invalid email or password.");
      }
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.icon}>📄</div>

        <h1 style={styles.title}>AI Resume Analyzer</h1>

        <p style={styles.subtitle}>
          {isSignup
            ? "Create your account"
            : "Welcome back! Login to continue"}
        </p>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={styles.input}
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />

          <button type="submit" style={styles.button}>
            {isSignup ? "Create Account" : "Login"}
          </button>
        </form>

        <p style={styles.switchText}>
          {isSignup
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            onClick={() => setIsSignup(!isSignup)}
            style={styles.linkButton}
          >
            {isSignup ? " Login" : " Sign Up"}
          </button>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f7fb",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial, sans-serif",
    padding: "20px",
  },

  card: {
    width: "100%",
    maxWidth: "420px",
    background: "white",
    padding: "40px",
    borderRadius: "20px",
    boxShadow: "0 15px 40px rgba(0,0,0,0.10)",
    textAlign: "center",
  },

  icon: {
    fontSize: "50px",
    marginBottom: "10px",
  },

  title: {
    margin: "0",
    color: "#111827",
  },

  subtitle: {
    color: "#64748b",
    marginBottom: "30px",
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
    marginBottom: "15px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    fontSize: "15px",
    outline: "none",
  },

  button: {
    width: "100%",
    padding: "14px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  switchText: {
    marginTop: "25px",
    color: "#64748b",
  },

  linkButton: {
    border: "none",
    background: "transparent",
    color: "#2563eb",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "15px",
  },
};

export default Auth;