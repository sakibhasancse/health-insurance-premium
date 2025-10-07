// Authentication Debug Component
import React, { useState } from "react";
import { authAPI } from "../services/api";

const AuthTest = () => {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const testLogin = async () => {
    setLoading(true);
    setResult("");

    try {
      console.log("Testing login...");
      const response = await authAPI.login(
        "admin@healthinsurance.com",
        "admin123"
      );
      console.log("Login successful:", response);

      // Test protected endpoint
      const userResponse = await authAPI.getCurrentUser();
      console.log("User info:", userResponse);

      setResult(
        `Login successful! Token: ${response.access_token.substring(
          0,
          20
        )}... User: ${response.user.name}`
      );
    } catch (error) {
      console.error("Login failed:", error);
      setResult(
        `Login failed: ${error.response?.data?.error || error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const testRegistration = async () => {
    setLoading(true);
    setResult("");

    try {
      const testEmail = `test${Date.now()}@example.com`;
      console.log("Testing registration...");
      const response = await authAPI.register(
        "Test User",
        testEmail,
        "Password123"
      );
      console.log("Registration successful:", response);

      setResult(
        `Registration successful! Token: ${response.access_token.substring(
          0,
          20
        )}... User: ${response.user.name}`
      );
    } catch (error) {
      console.error("Registration failed:", error);
      setResult(
        `Registration failed: ${error.response?.data?.error || error.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const clearTokens = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setResult("Tokens cleared");
  };

  const checkStoredToken = () => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    setResult(
      `Stored token: ${
        token ? token.substring(0, 20) + "..." : "None"
      }\nStored user: ${user || "None"}`
    );
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h2>Authentication Test</h2>

      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={testLogin}
          disabled={loading}
          style={{ margin: "5px", padding: "10px" }}
        >
          Test Admin Login
        </button>
        <button
          onClick={testRegistration}
          disabled={loading}
          style={{ margin: "5px", padding: "10px" }}
        >
          Test Registration
        </button>
        <button
          onClick={checkStoredToken}
          style={{ margin: "5px", padding: "10px" }}
        >
          Check Stored Token
        </button>
        <button
          onClick={clearTokens}
          style={{ margin: "5px", padding: "10px" }}
        >
          Clear Tokens
        </button>
      </div>

      {loading && <p>Loading...</p>}

      {result && (
        <div
          style={{
            padding: "15px",
            backgroundColor: "#f5f5f5",
            border: "1px solid #ddd",
            whiteSpace: "pre-wrap",
            marginTop: "20px",
          }}
        >
          <strong>Result:</strong>
          <br />
          {result}
        </div>
      )}

      <div style={{ marginTop: "30px", fontSize: "14px", color: "#666" }}>
        <h3>Instructions:</h3>
        <p>1. Open browser dev tools (F12) to see console logs</p>
        <p>2. Test admin login with predefined credentials</p>
        <p>3. Test registration with a new user</p>
        <p>4. Check if tokens are being stored properly</p>
        <p>5. Look for any API errors in the console</p>
      </div>
    </div>
  );
};

export default AuthTest;
