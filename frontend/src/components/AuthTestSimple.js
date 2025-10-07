// Quick test component to verify authentication flow
import React, { useState } from "react";
import { authAPI } from "../services/api";

const AuthTestSimple = () => {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const testLogin = async () => {
    setLoading(true);
    try {
      const response = await authAPI.login(
        "admin@healthinsurance.com",
        "admin123"
      );
      setResult("✅ Login successful! Token received.");
      console.log("Login response:", response);
    } catch (error) {
      setResult(
        "❌ Login failed: " + (error.response?.data?.error || error.message)
      );
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "500px",
        margin: "20px auto",
        background: "white",
        borderRadius: "8px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
    >
      <h3>🧪 Authentication Test</h3>
      <button
        onClick={testLogin}
        disabled={loading}
        style={{
          padding: "10px 20px",
          background: "#007bff",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Testing..." : "Test Admin Login"}
      </button>
      {result && (
        <div
          style={{
            marginTop: "15px",
            padding: "10px",
            background: result.includes("✅") ? "#d4edda" : "#f8d7da",
            border: `1px solid ${
              result.includes("✅") ? "#c3e6cb" : "#f5c6cb"
            }`,
            borderRadius: "5px",
            color: result.includes("✅") ? "#155724" : "#721c24",
          }}
        >
          {result}
        </div>
      )}
      <div style={{ marginTop: "15px", fontSize: "14px", color: "#666" }}>
        <p>
          <strong>Admin credentials:</strong> admin@healthinsurance.com /
          admin123
        </p>
        <p>Check the browser console for detailed logs.</p>
      </div>
    </div>
  );
};

export default AuthTestSimple;
